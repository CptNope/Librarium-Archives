# Changelog

## 0.100.1: easier on the battery

- **A phone's battery lasts longer.** The hall used to be drawn at every refresh of the screen, up to 120 times a second, even with nothing happening. Now it is drawn at full speed only while something moves: 15 times a second while you stand and look (30 on a computer), and twice a second when a phone has not been touched for 20 seconds or a panel covers the hall. A touch, a move or a glide wakes it at once.
- Phones that refresh faster than 90 times a second are drawn at every other refresh while moving.
- Each draw costs less: hidden exhibits are no longer gone through, a phone draws a little less far into the dark, and the blur behind the placard is gone on touch screens.
- The sound channels close when they have nothing to play, as an open one keeps a phone awake.
- The picture sharpens again after a slow spell on ordinary 60 Hz screens; before, it could stay soft for the rest of the visit.
- `?speed` in the address shows how often the hall is being drawn.

## 0.100.0: twenty-one new pieces

- **Twenty-one new pieces of music**, picked by Alexander Massar: four each for the entrance hall and Wings I to IV, and one for the Merchanary. Each has a name of its own in the soundtrack panel and the credits. All the music that was here stays.
- **The Merchanary has a song of its own**, Honey Seller. It plays while you stand at the stall, and the entrance hall's music comes back when you step away.
- **Each place carries on where it left off.** Walk back into a wing, today or next week, and you hear the piece after the last one, instead of the same first piece every time.
- **Agon**: the Scribe no longer stops the game when either side is shut in and has to pass.
- The music is now 76 MB in all, but a visitor only fetches the piece that is playing, about 2 MB. The WordPress plugin, which carries all of it, grows to match.

## 0.99.1: Karuta for two

- **Karuta online**: race a friend for the cards, each on your own device. A touch is timed by the reading on the device where it was made, so a slow connection makes nobody late, and a close one says how close it was. What a hand did is told to the other only when the poem is settled.
- The next poem is drawn when it is needed, so nothing on the page says what is coming. A game of Karuta saved with 0.99.0 carries on.
- The test of Salvo's Scribe no longer fails by bad luck now and then.

## 0.99.0: the hundred poems

- **Karuta** (Wing VI), the Japanese race to take cards by their poems. A poem is read a syllable at a time, and the first to touch the card with its closing words takes it. Ten cards each, ten without the hurry, or the full twenty-five.
- All hundred poems of the Hyakunin Isshu are here, in kana, as they are read, and in a line of English written for the hall. Click a card before the match to see its poem; after each round the whole poem stays up with its poet.
- Beginners can wait for the closing words, which are printed on the cards in our letters. The Labels switch takes those away and leaves the kana.
- Faults, sending cards and what cancels out follow the All Japan Karuta Association.
- Print and play: a hundred cards to take and a hundred to read from.
- **Agon** no longer stops dead when a side is shut in with no move at all: it passes.
- The test of Teen Patti no longer fails when every Scribe packs before your turn.

## 0.98.0: hounds, dablot and sáhkku

- **Hare and Hounds** (Wing IV), the French Military Game of 1886: three hounds, one hare, eleven points. Play either side. The Scribe has the whole game worked out, so at Sharp its hounds never lose.
- **Dablot Prejjesne** (Wing VI), a Sámi war game written down at Frostviken in 1921: thirty pieces a side on 72 points, where no piece can take one above its own rank. Take the king to win, or play the long game and take everyone.
- **Sáhkku** (Wing VI), from the Sámi of the Arctic coast: fifteen soldiers a side, all asleep until an X wakes them, three stick dice, and a king who serves whoever reached him last.
- **Komikan**, a Mapuche hunt from Chile with a puma and twelve dogs, joins the Adugo table.
- All with print and play, and online. Karuta, the last game on the list, will come by itself: it needs its hundred poems.

## 0.97.1: music for Wing VII

- **Wing VI's second piece** stopped short at exactly one minute, in full flow. Suno had made it that way, so there was no longer original to go back to. A new second take of 3:15 replaces it.
- **Wing VII** has two pieces of its own, clockwork (2:32) and lamplight (2:35), in place of Wing VI's.
- `tools/encode-music.mjs` now warns when a piece is still loud at its end.

## 0.97.0: games of touch

- **Crokinole** (Wing V), from Ontario, where the oldest board known was made by 1876: twelve discs a side, eight pegs and a hole worth twenty, by the rules of the World Championship. One round, four, or to 100.
- **Carrom** (Wing VI), from India: the striker, nine men a side, and the queen to be covered, by the laws of the International Carrom Federation. One board, or to 25 points.
- **A new way to play:** pull back from the disc and let go, use three sliders, or use the keyboard. A line shows where the shot will go. The discs slide, collide and drop by a small physics engine that gives the same answer in every browser, so two people online see the same shot.
- Every shot strays a little, the Scribe's too. Online, the server decides by how much.

## 0.96.0: the Game of Hope

- **The Game of Hope** (Das Spiel der Hofnung, Nuremberg, c. 1799, Wing IV): a race for two to four over thirty-six picture cards laid six by six, suggested by Alexander Massar. It is played by the leaflet sold with the cards. The same pictures later became the Lenormand fortune-telling pack.
- The thirty-six cards were drawn for the hall, and the print and play sheet can be cut into a pack.

## 0.95.0: boards and pencils

The fourth batch of the games visitors would expect to find.

- **Asalto** (19th century, Wing IV): the siege game on the board of Fox and Geese. You lead twenty-four soldiers against two officers in a fortress. The old penalty for a missed capture, the huff, is under Options.
- **Agon** (1842, Wing V): the Queen's Guards, the first modern game known on hexagons. Bring your queen to the throne with six guards round her.
- **Four in a Row** (Wing V): balls dropped down seven wooden chutes, and the truth, as far as it is known, about Captain Cook.
- **Sugoroku** (Wing VI): a picture race for two to four along the fifty-three stations of the Tōkaidō, on a sheet drawn for the hall.
- **Bulls and Cows** (Wing VII): a duel of secret numbers on squared paper.
- **Renju** at the Gomoku table, under Options: black's forbidden moves, by the international rules.
- All five new tables can be played online and with a friend here, and have placards checked against sources, game pages, and print and play.

## 0.94.0: four national games

The second part of the third batch. All four are games that a whole country plays.

- **Belote** (1921, Wing V): France's game for four, with a Scribe as your partner. The jack and nine of trumps are the best cards, and runs and fours are called at the first trick.
- **Canasta** (1939, Wing V): Uruguay's rummy, in its form for two, with 108 cards, wild cards, and a pile worth fighting over. Play one hand, or on to 5,000.
- **Teen Patti** (Wing VI): India's three-card game for two to six. Your cards lie face down until you choose to look, and betting blind costs half as much.
- **Dou Dizhu** (Wing VI): China's game of one landlord against two peasants, with bombs and rockets. Choose your cards, or press a suggested play.
- All four can be played online, with a friend here and saved, and have placards checked against sources, a chart of the cards or hands, game pages, and print and play.
- The packs with two jokers have one in colour and one in black and white.

## 0.93.0: cards round the world

The third batch of the games visitors would expect to find, in two parts. These are the first four.

- **Old Maid** (1831, Wing IV): draw from a hand held out to you, and don't be left with the odd queen. Black Peter is under Options.
- **Briscola** (18th century, Wing IV): Italy's three-card game, in which nobody has to follow suit. When the stock is gone, Sharp plays the ending perfectly.
- **Crazy Eights** (1930s, Wing V): match, shed, and name a suit, for two to six, with the commonest action cards as an option.
- **Truco** (Wing VI): the Argentine game for two, with envido, truco, bluffs, and dried beans for the score.
- All four can be played online, with a friend here and saved, and have placards checked against sources, game pages, and print and play. Crazy Eights, Briscola and Truco have a chart of the cards.
- The printed pages no longer vanish from the site when a release goes up.

## 0.92.0: dice and stakes

The second batch of the games visitors would expect to find.

- **Craps** (c. 1805, Wing IV): Hazard made simple. Pass, Don't Pass and three quick bets, with a marker for the point.
- **Crown and Anchor** (by 1821, Wing IV): six signs, three dice, and the callers' names for them.
- **Baccarat** (1847, Wing IV): chemin de fer, the kind for two in which the players still choose.
- **Pig** (1945, Wing V): throw again, or hold? Two wooden pigs race over a hundred pens, and a pale one shows what you would bank. At Sharp the Scribe plays the solved game.
- **Sic Bo** (Wing VI): three dice and a red cloth with the odds printed on it.
- All five can be played online, with a friend here and saved, and have placards checked against sources, game pages, and print and play.
- **Écarté and Gin Rummy:** the second player, online or at one screen, saw their own cards at the far side of the table, upside down. They are near and upright now.
- The link preview for the hall gives the right number of exhibits, and a test keeps it right.

## 0.91.0: four games everybody knows

The first batch of the games visitors would expect to find and couldn't. The rest are planned in docs/proposed-exhibits.md.

- **Lotto** (1778, Wing IV): the ancestor of bingo, with a printed ticket each and ninety wooden barrels in a bag. First to a row, or to the full ticket.
- **Roulette** (1796, Wing IV): a wheel that spins and a ball that finds its pocket. You and the Scribe each bet twenty counters against the bank over twelve spins, on the Blancs' wheel with one zero or the Paris wheel with two.
- **Shut the Box** (by 1958, Wing V): throw two dice and fold down tiles that add up to them. Nine tiles or twelve, three rounds each, and the Scribe at Sharp knows the exact odds.
- **Noughts and Crosses** (1858, Wing VII): chalk on a slate, always a draw with care; and three men's morris, the older game, under Options.
- All four can be played online, with a friend here and saved, and have placards checked against sources, game pages, and print and play.
- The lobby's placard now counts seven wings, not six.

## 0.90.0: notes from Librarium Games, December

- **How many in a pit.** At Oware, Kalah, Sungka, Bao and Toguz Korgool, point at any pit or store, on either side, and a label says how many it holds. On a touch screen the first tap shows the number and the second sows; the arrow keys show it and read it out.
- **Toguz Korgool** is easier at Gentle and Fair. The Scribe never miscounts, and even at Gentle it had been beating a player who always takes the most on offer nine times in ten; now that player wins most games at Gentle and about one in four at Fair. Sharp plays as before.
- **Hazard:** the caster throws the two dice across the cloth again, and they come to rest on the throw.
- **The message bar:** when a table offers several buttons (Hazard's stakes, say) they go on a row of their own, and the message keeps its room.
- **Hounds and Jackals:** the two "good" holes on each side are ringed in gold, round the hole itself; the marks for a move are the size of a hole; and a pin that reaches the goal goes to one of five new holes at the foot of the board. A saved game now sets its pins out where they stood.

## 0.89.0: Sprouts, and Wing VII complete

The last of Wing VII's eight tables: John Conway and Michael Paterson's game of 1967, on a sheet of paper with a pencil.

- **Playing:** start with two, three, four or five spots. Click a spot and every line you could draw from it shows faintly, with a ring where its new spot would go; click a ring to draw it. Whoever draws the last line wins.
- **The drawing** is a real one: the hall works out every line that makes a difference to the game, finds a way for each that crosses nothing, and shifts the drawing a little after each move so there is room for the next.
- **The Scribe** has searched the game to the end, from up to five spots, and agrees with the published results: the second player wins from two spots, the first from three, four or five.
- Online, with a friend here, Undo, Hint and Save; a placard, a fact-check entry, a game page and print and play.

## 0.88.0: Tangram and the Icosian Game

Two more of Wing VII's proposed tables open at the head of the wing, ahead of the Fifteen Puzzle.

- **Tangram** (by 1813): seven pale pieces in a red box beside a black lacquered board with a figure inlaid in it. Pick a piece up, turn it by eighths (and turn the parallelogram over), and lay it on a ring where it fits. There are eight figures: the square, the triangle, the rectangle, the parallelogram and the trapezoid (five of the thirteen convex figures), a house, a boat and a tower, each with a solution found by the hall's solver. Any way of filling the figure counts. Hint goes one step at a time and recovers from wrong starts.
- **The Icosian Game** (1857): Hamilton's flattened dodecahedron in mahogany and brass, with twenty numbered ivory pegs in a rack and a red cord that follows the voyage. As in his game for two, the Scribe lays the first five pegs (at Sharp, five that leave only two ways to finish), or you can start anywhere. Take pegs back when you are stuck; Hint searches for the voyage.
- Placards checked against Slocum, the British Library and the Hamilton sources (fact-check has the details), print and play for both, game pages, and the wing's introduction updated. Sprouts is the last of the eight still to come.

## 0.87.0: Wing VII, Games of Reason

The proposed seventh wing opens beyond Wing VI's arch, with five of its eight tables: puzzles and games that mathematicians made, solved or named.

- **The Fifteen Puzzle** (1880): fifteen boxwood blocks in a tray, after Matthias Rice's Gem Puzzle. The tray deals only scrambles that can be solved (a full scramble, or a light one of 24 slides); Hint follows a solution found by weighted A*.
- **The Tower of Hanoi** (1883): three pegs and three to eight discs of maple and walnut, with a plaque for "N. Claus (de Siam)". The score line counts your moves against the fewest, 2ⁿ − 1; Hint gives the next move of the shortest way home from wherever the discs stand.
- **Nim** (named 1901): counters in heaps on a tray, taken into a dish. Bouton's heaps of 3, 4 and 5, the Marienbad rows of 1, 3, 5 and 7, or four heaps of 5 to 11, and a switch for the misère game. At Sharp the Scribe plays Bouton's nim-sum.
- **Kayles** (1907): Dudeney's row of thirteen skittles with the second down, a full row, or ten. Click a pin to knock it down, alone or with a neighbour. At Sharp the Scribe plays by Grundy values.
- **Sim** (1969): six dots and fifteen lines on a sheet of paper, in red and blue pencil; a triangle of your own colour loses. The Scribe solves the whole game when the table opens, and at Sharp it cannot be beaten: the second player wins.
- The wing has its own arch, sign and banner, an introduction, a VII tab on the bar, a page of its own for each game, print-and-play sheets for all five, and a fact-check entry. Nim, Kayles and Sim are online; all five save, undo and hint. It plays Wing VI's music for now.
- The blueprints gain sheet A-107, Wing VII as built. Tangram, the Icosian Game and Sprouts stay in [proposed exhibits](docs/proposed-exhibits.md).

## 0.86.0: Hall L, the lobby

From Librarium Games' Version 2 notes: the lobby becomes its own hall, labelled L, with four desks.

- **Hall L** runs from the entrance wall to a new arch into Wing I, 18 m, with its own banner, music (the entrance hall's) and tab, **L**, before I to VI on the bar. Wing I now begins at that arch, with an introduction of its own; the hall is 13 m longer.
- **Four desks** stand against the walls, alternating sides as you walk in, each with a plaque, a placard and a button:
  - **The Augur's Desk** (the Games Desk, renamed): rooms to play online, and saved games to carry on. Every label that said Games Desk now says Augur's Desk.
  - **The Auracle**: a gramophone with a brass horn on a cabinet of records. It opens the soundtrack.
  - **The Merchanary**: a merchant's stall under a striped awning, stacked with papers and tied folders. It opens the print-and-play vault (0.82.0), which used to open from the Games Desk's placard.
  - **The Cardinal**: a desk of rubber stamps, an ink pad and an open passport, with a red cardinal on a brass perch. It opens the passport.
- **Blueprints:** a new sheet, A-100, the lobby's floor plan with a desk schedule; the cover's key plan, wing schedule and sheet index include it; Wing I is drawn from its arch; the typical bay, the sections and the details follow the new arch numbering. The glTF models need exporting again (docs/drawings.md).
- **Docs:** the visiting guide (Hall L and its desks), the drawings, the online guide. **Tests:** a browser test that the bar has the L tab, the four desks stand in order down the lobby, each placard has its button, and the Cardinal opens a passport that starts at Wing I.
## 0.85.0: Touring for three, four and six

From Librarium Games' Version 2 notes: Touring with 3 players (1v1v1), 4 (2v2) and 6 (2v2v2), online included.

- **Players: 2, 3, 4 or 6**, beside Play at the Touring table. Three each drive their own car. Four and six play in pairs, partners across the table driving one car together, as at Mille Bornes, its descendant: either partner's mileage, Go or remedy goes on the shared car, and the pair wins together. Play passes to the left; the dealer moves round.
- **A delay is aimed.** With three cars, a delay card offers every moving car: click the card, then the ring on the Go pile of the car to stop (the Scribe picks the car furthest along). Country and City Limits still set the road for every car.
- **The table** lays out each car's trip and Go pile, yours near; with three cars the other two share the far side. The other hands lie face down round the edge, on the sides as well. The score line names each car by its drivers ("You and North 23 · West and East 12").
- **At one screen and online**, every seat can go to a friend, as at Hearts: the hand-off screen at one device, or the host's choice of table size and people online (two people at four as partners or opponents). The referee's view keeps every other hand hidden.
- **Docs:** the rules text, the exhibit and online guides, the engine notes. **Tests:** rules tests for the shared car, play to the left, the pair's win and the aimed delay; whole games between Scribes at three, four and six with every card accounted for; Touring added to the seat-count tests (every size, with people and with the Scribe) and the online seat-count test; a browser test that every hand and every car has its place at three, four and six.
## 0.84.0: how the pieces move

From Librarium Games' Version 2 notes: a button like Scoring for the chess and tafl games, showing each piece beside a small board marked with its moves.

- **Pieces**, beside the score at seventeen tables: Chess (and Kriegspiel), Chaturanga, Chaturaji, Shatranj, Medieval chess, Courier chess, Four Seasons, Makruk, Xiangqi, Janggi, Shogi, Jungle, Rithmomachia, Brandubh, Hnefatafl and Tablut. Each piece's picture, from the Components list, beside a small board with the piece in the middle, moving up, and every place it can reach marked. The marks are drawn as SVG, and each chart's legend lists only the marks it uses: moves or takes, any distance, moves only, takes only, only sometimes (the pawn's double step, the soldier across the river, the promoted shogi piece), a point that stops the move (the Chinese horse's leg and elephant's eye, Rithmomachia's squares between), and the piece a cannon jumps.
- Xiangqi and Janggi boards are drawn as points and lines, with the palace's cross where it decides the move and the river behind the soldier. Jungle draws the river beside the animals: the rat swims, the lion and tiger leap it. The tafl charts add how a piece is taken and how the king is taken, at each table by its own rules. Rithmomachia's pieces are drawn by shape.
- The moves follow each engine's rules text. One chart at a time: Scoring, the rules, the moves list and the chat each close it.
- **Docs:** the visiting guide. **Tests:** a browser test that every picture named is in the Components list and every chart marks something, that Xiangqi and Hnefatafl show a row and a board for every piece, that the rules close the chart, and that a race game has no Pieces button.
## 0.83.0: pieces that read the right way up

From Librarium Games' Version 2 notes: on the Xiangqi, Janggi and Jungle tables the characters lay sideways to both players.

- **Xiangqi, Janggi, Jungle:** every piece now reads upright to whoever is looking, both sides' pieces alike, in the original script or in English. At one screen and against the Scribe they face the near seat; online, the player in the far seat sees them all turned to face them. The cause was the way a disc's top face is mapped; a new `capReads` remaps it (`src/hall/03b-labels.js`). Janggi's octagonal pieces keep a flat edge toward each player.
- Shogi's pieces are left as they are: their wedge points at the opponent, which is how the game shows whose piece is whose.
- **Tests:** a browser test that the pieces face the near seat, and the far seat when it is the one looking.
## 0.82.0: notes from Librarium Games, the hall

The second part of Librarium Games' Version 2 notes: the placards, print and play, the keys and the credits. (0.81.0 has the first part, the tables.)

- **Placards:** only **Take a seat and play** stays below the scroll. The grey note on how a table was reconstructed and where it comes from now sits at the bottom of the scroll, after the details.
- **Print and play vault:** the A4 and Letter links are gone from the placards and gathered in one vault, opened from the Games Desk in the entrance. It lists every playable table by wing, with a search box and an A4 or Letter choice (the paper of the visitor's country to start). Each PDF unlocks once the visitor has beaten the Scribe at that table, at any level; a locked one says so and takes you to the table.
- **Keys:** WASD walks (A and D step sideways) and the arrow keys look: left and right turn, up and down look up and down. The **?** panel gains three settings: the keys (**WASD walk · arrows look**, **Arrows walk · WASD look** for southpaws, or **Both walk**, as before), looking up and down **Normal** or **Inverted**, and the touch joystick on the left or the right. The panel now scrolls when it is taller than the screen.
- **Credits:** "Made by Librarium Games", without the list of its games. Design and development lists the publisher, Librarium Games; the year, 2027; the designers, Jeremy Anderson & Alexander Massar; programming, Jeremy Anderson Tech; and editing, Alexander Massar. The soundtrack line no longer names Suno: the tracks were made on a paid plan, which asks for no credit. A place for the beta testers at the end, and for founding supporters once there are any (a list at the top of `src/hall/19c-credits.js`).
- **Docs:** the visiting guide's controls table and print-and-play section.
- **Tests:** the placard's single button and its note last, the vault locked and unlocked with both papers, and the keys walking and looking, swapped for a southpaw.
## 0.81.0: notes from Librarium Games, first part

The first fixes from Librarium Games' second round of patch notes.

- **Bell and Hammer:** each card, once sold, slides over beside its owner's counters and turns to face them, so you can see who owns what at a glance. It replaces the counter of the owner's colour that sat on the card. The eight dice in the message bar sit in two rows of four, so the message has room again. The dice on the table sit nearer the bowl, clear of your cards.
- **Puluc:** when every piece a side has left is a prisoner in the other's towers, with none in its house to come out, the game ends there, without playing out the towers carrying them home. The rules say so.
- **Tien Gow:** a chart under Scoring: the eleven civil tiles and six military numbers in order, the civil, mixed and military pairs, the Supreme pair, the sets of three and four, and how the hand is settled, each with the tiles themselves.
- **Zohn Ahl:** the staves in the message bar are half as wide again, so the colour of each groove shows.
- **Pace:** a new setting beside Hints. Pace: auto (the default) lets messages go on by themselves, as before. Pace: step holds each until Next (or Enter): the Scribe's moves, auctions and deals at every table. One setting for every table, remembered; online play always runs on auto.
- **Tests:** Puluc ending on a last piece taken prisoner, and not while a piece is still in its house.

## 0.80.0: Generala, Tien Gow and Kriegspiel

Three new playable exhibits, against the Scribe, with friends at one screen, online, and as print and play.

- **Generala** (Wing VI, Latin America): five dice, a felt tray and a leather cup, and the score card beside it, for two to four. Throw up to three times, clicking dice to keep them, and fill a box by clicking it on the card, where each open box shows in pencil what the throw would score. Escalera, Full, Poker and Generala, 5 more for a hand made at the first throw, and a Generala servida wins at once; a Double Generala is an option. The Scribe works out exactly which dice to keep, over both throws to come at Sharp.
- **Tien Gow** (Wing VI, China): the trick-taking game of Chinese dominoes, for four, with tiles of ebony and white and red pips. Leads of a tile, a pair, the Supreme pair or a set of up to four; a play beats only a higher one of the very same kind, or goes face down; the last trick wins the hand, and every player settles with its winner against four tricks, the banker doubled. Online, each hand and every tile thrown face down stay hidden. Sharp plays each hand out many times over the tiles it has not seen.
- **Kriegspiel** (Wing V, 1899): Henry Michael Temple's chess in the dark. Only your own army stands on your board; behind a screen, an umpire rules on every move, says "No" to an illegal one, and announces captures by square, checks by their line, and pawn tries. The Scribe plays blind too, from its own pieces and what it hears, keeping a list of where the enemy king may be. Online, the server sends each player only their own side, and the other's moves only as the umpire announced them (a new `moveFor` in the referee's views); at the end both armies are shown.
- **Fixes:** Liar's Dice's table passed nothing to the dice sound, which threw when sound was on. Wing V's placard now counts all its tables (twenty-one, with Kriegspiel).
- **Docs:** a page and turn diagram for each, the placards checked in the fact-check notes, the Scribe's methods and strength, the options, the online and WordPress guides; 109 exhibits, 105 playable, 103 online.
- **Tests:** rules tests for all three (scoring, servida, the Double Generala; the tiles, sets, what beats what, discarding a set tile by tile, the settlement, the last single trick; a try refused, announcements of captures and checks, a page playing from the umpire's words alone, a Scribe that does not look at the other side), and an online test that the other side and the squares of its moves never reach a Kriegspiel player.

## 0.79.0: Sixteen Soldiers, Sungka and Durak

Three new playable exhibits, against the Scribe, with friends at one screen, online, and as print and play.

- **Sixteen Soldiers** (Wing VI, Sri Lanka, India and Bangladesh): sholo guti, sixteen soldiers a side on an alquerque square with a triangle on two sides, drawn in clay, pale shells against dark seeds. Soldiers step any way along the lines and take by jumping, again and again in one turn if they like; taking is never compulsory; take them all to win. After Henry Parker's account of 1909.
- **Sungka** (Wing VI, the Philippines): the boat-shaped board, seven holes a side and a store at each end, 98 cowries. Sowing goes clockwise through your own store; a last shell in a hole with shells sows on, in your store moves again, in an empty hole of yours takes the hole opposite. Both of you open at once, as in the Philippines: each chooses a hole unseen (online, the server keeps the first choice secret), the two scoops are sown together, and whoever finishes first moves next. Taking turns from the start, the first player could bank seventy of the 98 shells in one turn, and the first player won every game between two Scribes. One round, or (under Options) rounds in which holes that cannot be filled again are burnt, charred on the board.
- **Durak** (Wing IV, Russia): podkidnoy durak for two to six at a kitchen table: six cards each, the trump turned up under the talon, attack and defence, throwing in on ranks already played, picking up. No winner, only a fool. Each hand and the talon stay hidden online, and an attacker with nothing to throw in is asked all the same and passes, so a skipped turn gives no hand away.
- **Docs:** a page and turn diagram for each, the placards checked in the fact-check notes, the Scribe's methods and strength, the options, the online and WordPress guides; 106 exhibits, 102 playable, 100 online.
- **Tests:** rules tests for all three (the triangles' lines, chains of jumps; relays, moving again, captures, burnt holes; beating, throwing in, picking up, who attacks next, every size and level), Durak among the seat-chosen tables in the players and online tests and a server room, and a hall test that moves, sows and attacks at each.

## 0.78.1: a stronger jaguar

- **Adugo's jaguar** hunts better. It now weighs forks (a step from which it can jump two dogs at once), loose dogs anywhere it can reach, drawn toward the nearest, and the open ground it can roam, and it plays its jumps out at the end of its search. Against the same dogs it wins more than twice as often as before.
- **Gentle dogs** now step a dog at random one move in four, so a visitor learning the jaguar has gaps to find. A Fair jaguar beats them; Fair dogs beat a Gentle jaguar.

## 0.78.0: Dara, Adugo and Toguz Korgool

Three new playable exhibits in Wing VI, against the Scribe, with a friend at one screen, online, and as print and play.

- **Dara** (Nigeria and Niger): the West African game of threes, in thirty hollows scooped in a tray of sand, with doum-palm nuts for you and short sticks for the Scribe. Twelve each are placed one at a time, then moved a step along a row or column; a move that makes exactly three in a row takes a piece not in a three, and no row may ever reach four. Rows of three made while placing take nothing; the rule of Niger that forbids them is under Options. The Scribe weighs pieces and the threes it can close in one step.
- **Adugo** (Brazil, the Bororo): the jaguar game, one jaguar against fourteen dogs on the alquerque square and the jaguar's den, scratched into earth. Play either side. The jaguar may chain its jumps, played hop by hop, the dogs taken laid aside; five taken wins for it, and the dogs win by hemming it in. Between Scribes the dogs win or draw, which the Scribe's notes say.
- **Toguz Korgool** (Kyrgyzstan and Kazakhstan): the mancala of nine holes a side, 162 stones, on a carved plank with the hole numbers and two kazans. Sowing from the emptied hole, even counts taken, and the tuzdyk, marked with a ring in its owner's colour, every stone sown into it going to its owner. More than 81 wins.
- **Docs:** a page for each game with its turn diagram, the placards checked in the fact-check notes, the Scribe's methods and measured strength, the options (a Side row for Bagh-chal and Adugo), and the online and WordPress guides; 103 exhibits, 99 playable, 97 online. The move list names Toguz Korgool's holes by number and Dara's and Adugo's points by square.
- **Tests:** rules tests for all three (the rule against four, one capture for two rows, chains of jumps and the den's lines, sowing, the tuzdyk and its limits, the end of the game), saved games for all three, and a hall test that places, moves and sows at each.

## 0.77.0: Liubo, Peg Solitaire and Liar's Dice

Liubo becomes playable, and two new exhibits join the hall.

- **Liubo** (Wing II, by the 4th century BCE): the Han board game, until now on display only, is playable as a reconstruction of our own, and the placard, the rules and the table's opening line all say so, since its rules are lost. Six pieces a side run a ring of sixteen stations through the board's T, L and V marks, moved by six sticks (count the marked sides; none counts 6). A piece that comes round to its own T is stood on end as an owl; only owls kill, never on a T, and an owl that ends on a T catches a fish. Six fish win, or three for a short game. What it keeps from the sources (the six sticks, the owl, the fish and the six tokens, killing) and what it invents are set out in the exhibits guide. The board now shows its water square and circles; the bar before the first throw shows six sticks. The Scribe weighs the enemy owls' reach; Sharp looks two throws ahead.
- **Peg Solitaire** (Wing IV, by 1697): the puzzle of Louis XIV's court, on a round walnut board, the English board of 33 holes or the French of 37 under Options. Jump a peg over its neighbour and lay the taken peg in the groove round the rim; one peg left solves it. No Scribe: Undo, and a Hint that follows a known solution from the start of either board, or searches out a way to one peg from wherever you are.
- **Liar's Dice** (Wing VI, traditional): Dudo as played in South America, for three to six at a tavern table. Five dice each under a leather cup, your own cup lifted so you see yours; bids chalked on a slate; ones wild, and the calza under Options. At "Dudo!" every cup is lifted and the dice that count slide forward. The Scribe reckons the odds from its own dice; Sharp also reads the bids. A chart of how dice count and how to raise. Online, each player's dice stay on their own device until the cups are lifted. The placard keeps to what the record shows: the Inca origin and the Pizarro story are legends.
- **Peg Solitaire's board** shows its four French holes stopped with a dark inlay when the English board is set out.
- **Docs:** a page for each game, the placards checked in the fact-check notes, the Scribe's methods and measured strength (Liubo: Fair beats Gentle 276–24, Sharp beats Fair 230–70; Liar's Dice: a Sharp seat among three Fair ones is top in 56% of games), the options, online and WordPress guides, and the wing introductions brought up to date: 100 exhibits, 96 playable, 94 of them online. The README's list of playable tables by wing is filled in.
- **Tests:** rules tests for all three (Liubo's owls, kills and fish; jumps on both peg boards and Hint solving from the start and from off the book; bids, wild ones, Dudo and calza), Liar's Dice at every size of table with people and the Scribe, online with hidden dice, and a hall test that sits at each.

## 0.76.1: Leaving a table mid-glide

- **Fixed:** leaving a table, or changing one of its rules, while the camera was still gliding to it could leave the next table stuck. The first table's start finished its glide and then began its first turn on the next table's game, so you could be offered no move at all in another player's turn (seen at Poker). A table's start now stops if it is no longer the table in play when the glide ends. A hall test sits at Salvo and then, mid-glide, at Poker to check it.

## 0.76.0: Mehen, Vingt-et-un and Surakarta

Mehen becomes playable, and two new exhibits join the hall; all three against the Scribe, with friends at one screen, online, and as print and play.

- **Mehen** (Wing I, c. 3100–2300 BCE): the coiled-serpent board, until now on display only, is playable as a reconstruction of our own, and the placard, the rules and the table's opening line all say so, since no rules survive. Marbles race from the serpent's tail at the rim to its head at the centre, on a body of 31 spaces; four stick dice; your first marble home wakes your lion in the head, which prowls the coils and pounces on the other side's marbles. Four marbles each, or six under Options. The board is new: 31 spaces, each of three ribs, in two tones so they can be counted. The Scribe weighs each marble's danger from the other lion; Sharp looks two throws ahead.
- **Vingt-et-un** (Wing IV, by 1611): twenty-one as the French rules of 1817 give it, a banker against two to five punters at a green table with Poker's chips. Stakes of 1 to 5, two cards each, naturals paid double, punters who go over paying at once, the banker playing last; a tie stands off. The first punter dealt a natural takes the bank, as in Hoyle (or, under Options, the bank passes to the left every deal). Three to six players, twelve or twenty-four deals; a chart of what the cards count and what is paid. Each hand stays hidden until it is shown, online too.
- **Surakarta** (Wing VI, first published in 1970): the Javanese game of loops, on a board with the inner circuit inlaid in red and the outer in green. A piece steps one point any way, or captures by running a circuit round at least one corner loop; a capture is shown running the lines and loops to the piece it takes. The Scribe searches with captures played out.
- **Docs:** a page for each game, the placards checked in the fact-check notes, the Scribe's methods and measured strength, and the online, visiting and WordPress guides; the exhibit counts brought up to date (98 exhibits, 93 playable).
- **Tests:** rules tests for all three (the lions and the head, the loops and their routes, stakes, naturals and stand-offs), Scribe-against-Scribe games, the online tables, and a hall test that sits at each.

## 0.75.0: Poker, Salvo and Puluc

Three new playable exhibits, against the Scribe, with friends at one screen, online, and as print and play.

- **Poker** (Wing V, draw poker by 1850): draw poker for three to six at a green-baize table, as the American Hoyle of 1875 and R. F. Foster's *Practical Poker* give it. Everyone antes 1 a deal; bets and raises are 2 before the draw and 4 after, three raises a round; a draw of up to three cards; side pots for a player all in; twelve or twenty-four deals. The Scribe works out its chance of winning the pot by dealing out the unseen cards many times (at Fair and Sharp, only hands that would have drawn as many cards as each player did), and Sharp bluffs now and then. A chart of the hands, drawn in the pack you choose.
- **Salvo** (Wing V, 1931): the pencil-and-paper naval game the Starex company sold as Salvo, the forerunner of Battleship, on a sheet drawn after the old pads. Nine ships a side on a 10 × 10 sea, never touching; a salvo is one shot for each ship afloat. Each shot is answered at once and a hit names its ship; a round always ends with both salvos, so the first to fire has no edge and both fleets sunk in one round is a draw. Each fleet stays hidden: online it never leaves its own device until it is hit. The Scribe finishes a ship it has hit before hunting again; Sharp samples whole fleets that fit what it has seen.
- **Puluc** (Wing VI, recorded in 1906): the Maya running fight of the Kekchi and Mopan, after Karl Sapper and R. C. Bell: a road of nine spaces on a palm mat, five stones a side running at each other, four maize kernels blackened on one side. Land on an enemy and carry it home as a prisoner in a tower; the enemy can take the whole tower back. The kernels shake in the bar beside the message, and the Scoring chart shows each throw.
- **Rules you can change**, under Options at each table: Poker's Draw up to five and Bets of 5 and 10; Salvo's Finish the round (on by default; off, the first to sink the whole fleet wins); Puluc's Free your own from a tower (off by default, as R. C. Bell allows it). Online, the host's choices are the room's.
- **Docs:** a page for each game, the placards checked in the fact-check notes, the Scribe's methods and measured strength, and the online, visiting and WordPress guides; the exhibit counts brought up to date (96 exhibits, 90 playable).
- **Tests:** rules tests for all three (hand ranking and side pots, fleets and salvos, towers and prisoners, Scribe-against-Scribe games), the online tables, and a hall test that sits at each.

## 0.74.0: Throws back beside the message

The throws of 0.72.0, tumbling across the table, could clip into the board and pieces and felt slow. Throws are shown in the bar beside the message again, as they were before: the dice, sticks, staves, cowries, beans, pyramids or teetotum shake there, then settle on the throw.

- **The table's own pieces** stay where they lie and turn in place to show the throw: Hazard's two dice, Zohn Ahl's four staves on the ahl stone, Bell and Hammer's eight dice. Nothing flies across the table.
- **Bell and Hammer** now shows its eight dice in the bar too, each blank or with its pips, bell or hammer.
- **Fixed:** Hazard's and Bell and Hammer's dice could rest tilted when showing some faces; each face is now turned up first, then the die is turned about the upright.
- The tumbling throw (`21e-throws.js`) and its knock sounds are removed; the shaken-dice rattle is back.
- **Docs and tests:** the visiting guide; a hall test that throws at Ur and Zohn Ahl and checks the bar and the staves.

## 0.73.0: More scoring charts

The Scoring button, first at Hanafuda and the combination games, now opens a chart at twenty-one more tables.

- **Throws:** Senet, the Royal Game of Ur, Yut Nori, Tâb, Hounds and Jackals, Pachisi, Patolli, Zohn Ahl, Hazard, Chaturaji, Bell and Hammer and the Game of the Goose. Each throw is pictured as it lies on the cloth, seen from above: two white sides of four sticks, a cowrie mouth up, the sahe's green groove, an inlaid tip of an Ur pyramid, the dice. Beside each, what it counts and whether it throws again; then what else pays or costs (Patolli's treasures, Zohn Ahl's counters, Hazard's nicks and outs for every main, Chaturaji's dice and captures, Bell and Hammer's picture cards and the Inn, the Goose's squares).
- **Cards:** Whist, Euchre, Karnöffel, Ombre, Écarté, Spades, Contract Bridge, Ganjifa and Touring. Honours, the bowers and the Joker, the matadors and Karnöffel's powers are drawn in this deal's trumps (or chosen suit) and in the pack you chose; Bridge has its whole contract scoring, Ganjifa its strong and weak suits on its own round cards, and Touring every kind of card with what it does.
- **Docs and tests:** the visiting guide, and a hall test that opens a throw chart and a trick-game chart.

## 0.72.0: Thrown dice

Every throw is now thrown on the table. Before, only Hazard and Bell and Hammer threw dice and Zohn Ahl its staves, and their dice could land tilted or on the wrong face; everywhere else the dice only shook in the bar.

- **A small rigid-body throw** (`src/hall/21e-throws.js`): gravity, bounces and friction at each corner that touches the cloth, the pieces knocking into each other, run ahead of time and played back. Then each piece is relabelled by one of the turns that leave its shape unchanged (24 for a cube, 12 for Ur's pyramid, a half turn for a stick), so that what lands on top is exactly the throw the game made, here or from the referee online. The motion is the simulation's; the result is the game's.
- **At every table that throws:** cube dice at Tables, Nard, the Goose, Snakes and Ladders, the Landlord's Game, Ludo, Chaturaji, Hazard (its own bone dice) and XII (three); Ur's four pyramids, two tips inlaid; throwing sticks at Senet, Hounds and Jackals, Tâb and Yut Nori; Zohn Ahl's own staves; Pachisi's six cowries; Patolli's five beans; Bell and Hammer's eight dice; and a teetotum that spins, slows, wobbles and falls on its number at the Mansion of Happiness and the Checkered Game of Life.
- **Where they land:** a clear patch of cloth beside the board, to the player's right and halfway back, found by looking down on the table and checking that nothing stands within the patch: not the board, a drawer or a piece. At Tables the dice may land in the board's own tables. The Scribe's throws come from its side of the table.
- **Sound:** each knock is a click, as loud as it hit: bone for dice, duller wood for sticks.
- **Fixed:** Hazard's and Bell and Hammer's dice could land tilted, or on the wrong face (the face turn and a random spin were combined in the wrong order).
- With reduced motion, the pieces are laid down at once.
- **Docs:** the visiting guide describes the throw.
- **Tests:** a hall test throws at Ur and Tables and checks that every piece lies flat on the cloth, showing the throw.

## 0.71.0: Touring

A new exhibit in Wing V, playable: Touring (1906), the American motoring card game that Mille Bornes is widely believed to come from.

- **The placard:** William Janson Roche's patent, U.S. 836,537 of 1906; the Wallie Dorr Company's pack of 100 cards; Parker Brothers from 1925, the mileage raised as cars grew faster; and Edmond Dujardin's 1000 Bornes of 1954, which Parker Brothers took to America in 1962 as Mille Bornes.
- **The table:** you against the Scribe, or a friend online with each hand on its own device. A 50-mile trip, finished exactly. Five cards each; draw one, then play one or throw one away. Go before any mileage; no 10-mile cards within city limits, until someone plays Country; a Collision, Out of Gasoline or Puncture stops the other car and costs an hour's run for each hour, and the remedy and a Go start it again. Your trip runs in a row from your Go pile; the road card lies beside the pack.
- **The cards** are painted for the hall in the manner of an Edwardian motoring card, not copied from the old packs: mileage on a milestone, Go in green, the delays in red, the remedies in blue, the speed limits as road signs.
- **House rules,** so that every game finishes: a delay once played stays out of the new pack, and if the pack runs out a fourth time, the car further along wins. The patent's 100-mile trip is left out: two cars on the 1906 pack use up the small cards before both can finish exactly.
- **The Scribe** gets moving again first, plays delays when they hurt, and drives the longest card that keeps an exact finish in hand. Fair beat Gentle 613–386 over 1,000 games.
- **Print and play:** the whole pack and the rules.
- **Docs:** the exhibits guide, fact-check, sources, engines, the Scribe, online and WordPress (the `touring` start exhibit), and a game page.
- **Tests:** six rules tests (the pack, Go and the speed limit, delays and their cost, the road, the fourth pack, whole games between Scribes), Touring in the online play and card-privacy tests, and a hall test.

## 0.70.0: Original or English labels

From Librarium Games' notes: a way to read the pieces and cards of a game in their own language or in English.

- **Labels**, a switch beside the board at Shogi, Xiangqi, Janggi, Ma Diao, Tarocchi and Hanafuda, redraws every piece or card in place. In English, a shogi pawn reads PAWN with 歩 small beneath it, as in the sketch that came with the notes. Xiangqi and Janggi pieces read GENERAL, ADVISOR or GUARD, ELEPHANT, HORSE, CHARIOT, CANNON and SOLDIER, with their characters beneath. Promoted shogi pieces read TOKIN, +LANCE, +KNIGHT, +SILVER, HORSE and DRAGON in red. Ma Diao's money cards are worded in English, and Tarocchi's trumps and court cards are named in English instead of Italian.
- **Hanafuda** keeps its English captions by default. **Original** captions the cards in Japanese: the month and its plant (一月 · 松), and the kind of card with its reading (光 hikari, 種 tane, 赤短 akatan, 青短 aotan, 短冊 tanzaku, カス kasu).
- The choice is kept for each table. The game is not restarted, the scoring chart follows it, and the exhibit on display goes back to its usual labels when you leave.
- **Ma Diao:** a single string now reads "1 string".
- **Docs:** the visiting guide describes the switch.
- **Tests:** a hall test switches Shogi's labels to English and back, and checks that the exhibit on display leaves in kanji and that the choice is kept.

## 0.69.0: A components list in the rules

From Librarium Games' notes: in a game's rule book, a way to see the pieces and what they are called.

- **Components**, a button in the rules of twenty-one tables, lists every kind of piece, card or tile: a picture of it as the table draws it, its English name and its name in its own language (Sanskrit for Chaturanga and Chaturaji, Persian and Arabic for Shatranj, Thai for Makruk, Chinese, Korean and Japanese readings for Xiangqi, Janggi, Shogi, Jungle, Mahjong, Ma Diao and Hanafuda, Persian for Ganjifa, Italian for Tarocchi), how many each side has, and what it does. Carved pieces are photographed from the table's own builders by a small second renderer; painted faces (discs, tiles and cards) are shown as painted, promoted shogi pieces beside their unpromoted sides. **Back to the rules** returns.
- The tables: Chess, Chaturanga, Chaturaji, Shatranj, the Lewis chessmen, Courier chess, Four Seasons chess, Xiangqi, Janggi, Shogi, Makruk, Jungle, Brandubh, Hnefatafl, Tablut, L'Attaque, Mahjong, Ma Diao, Hanafuda, Ganjifa and Tarocchi.
- **Docs:** the visiting guide describes the list.
- **Tests:** a hall test opens Shogi's list and checks its eight kinds of piece, each pictured, with Japanese names, and the way back.

## 0.68.0: Hanafuda in its traditional dress

From Librarium Games' notes from playing ("it's almost harder to learn the game in English than it is in Japanese right now"): the 48 Hanafuda cards are repainted after the traditional designs of the Edo-period packs, from scratch for the hall, not copied from any printed pack. Each month has its plant in its customary colours (pine and crane with the red sun, plum and the bush warbler, the cherry curtain, wisteria and the cuckoo, iris and the eight-plank bridge, peony and butterflies, bush clover and the boar, the pampas moon and geese, chrysanthemum and the sake cup, maple and the deer, the rain man, swallow and lightning of the willow, and the paulownia phoenix), and the red poem, red and blue ribbons where they belong. A small caption along the foot of each card gives its month, what it shows and its worth (20, 10, 5 or 1). The scoring chart, the print-and-play cards and the placard's display use the same faces.

## 0.67.0: Scoring charts

From Librarium Games' notes from playing: at the tables that score by combinations, a **Scoring** button beside the score opens a chart of every way to score, with its points and the cards themselves, drawn from the table's own faces in the pack you chose. At Hanafuda the cards you have already taken are bright and the rest dimmed, so you can see how near each yaku is. Eighteen tables: Hanafuda, Mahjong (the winning hands), Scopa, Cassino, Gin Rummy, Conquian, Cribbage, Primero, Bézique, Pinochle, Piquet, Pope Joan and Nain Jaune (their boards), Hearts, Skat, Tarocchi, Ma Diao and Faro.

## 0.66.1: The lamp, the review button, and a date for Hanafuda

From Librarium Games' notes from playing:

- **The table lamp follows you.** It hung over the near side of every table, so from the far seat (online, the second player) it shone straight back off glossy pieces, and Reversi's black discs looked almost white. It now hangs toward whoever is looking. Reversi's dark discs and the black Go and Gomoku stones are darker and less glossy too: their colours were lighter than they looked in the code.
- **Review turns played.** The button at the end of a game that steps back through it was called "Replay the game", and was easy to take for a new game.
- **Hanafuda** is dated by 1816: the year hana-awase, its forerunner, was banned as a gambling game, the earliest record.

## 0.66.0: Five new exhibits

Five games suggested by Librarium Games, each researched, placarded and playable against the Scribe, with friends at one screen and online, with a print-and-play PDF.

- **Nain Jaune** (Wing IV, beside Pope Joan): the French game of the yellow dwarf, first printed in 1760, played by the rules of 1789 that are still played. Three to eight players, a board of five compartments for the stakes, runs up the ranks in any suit, *bête* and the Opera. A deal each, or two.
- **Bell and Hammer** (Wing IV): the Viennese dice game of the early 1800s (Glocke und Hammer, the Schimmel). Two to six players auction five picture cards, then throw eight dice, each marked on one face only, for the pot; the Schimmel and the Inn take their dues.
- **L'Attaque** (Wing V): Hermance Edan's battle game, patented in 1908–09, the parent of Stratego. Two armies of 36 pieces with hidden ranks on a board of 9 × 10 squares with three lakes; set out your army, then attack to see what you face. Each army stands in tin stands facing its owner; online the other army comes as backs until a fight shows a piece, and at one screen a hand-off screen hides each army in turn.
- **Ganjifa** (Wing VI) leaves its glass case: three players with the 96 round cards of a Mughal pack, as a modern reconstruction from Chatto, Wilkins and McLeod. The mir of red gold opens by day, of white gold by night; a leader holding a hukm must lead one, and one with none has the lead drawn from their hand; beat the winning card if you can, or play anything.
- **Zohn Ahl** (Wing VI): the Kiowa stave game Stewart Culin recorded, on a blanket with forty stones round the ahl stone. Throw four staves (one the green sahe), run your awl round against the Scribe's, fall into the creek, whip the other awl, and win every counter. The placard says the Kiowa Tribe is the authority on its own game.
- **Online:** 85 tables. A move can now carry what it settled from cards a page may not see (`moveFacts`): who holds the next rank at Nain Jaune, a fresh arrangement at L'Attaque, a lead drawn blind at Ganjifa.
- **Docs:** each new exhibit in the exhibits guide, fact-check, sources, the engines and Scribe guides, with its turn diagram; the proposed exhibits are all built.
- **Tests:** rules tests for each new game; the online tests play each one out between people and check that no seat ever sees a card or piece it should not.

## 0.65.1: Cassino's Scribe no longer stalls at a table of three or four

- **Cassino:** at a table of three or four, a seat can be left owning a build with no play for any card in its hand. The rules then let it trail, but a Scribe in that seat found no play and stopped the game, at one screen and online alike. It now trails its least valuable card. This was rare (about once in a few hundred deals), and CI caught it on main.
- **Tests:** a rules test sets up that position at each of the Scribe's levels. A stress run of 720 to 1,200 games at every table size for Cassino, Scopa, Dominoes, Cribbage, Primero and Pinochle found no other table that stalls.

## 0.65.0: Chat in online games

- **Chat:** everyone in an online room can write to everyone else in it. At the Games Desk, the chat sits under the room, so you can agree on a game before suggesting one. At the table, a **Chat** button in the top bar opens a panel where the rules and the moves open. A message that comes while the panel is shut shows for a few seconds under the bar (tap it to open the chat), the button counts what you haven't read, and in the hall a message comes as a passing note with a dot on the people button. A soft bell rings for each message from someone else.
- **Names:** you, and your friend. At a table for three or more, each person is named by their seat once a game is on.
- **Plain text:** a message is up to 300 characters. The server takes out control characters and invisible marks, folds runs of spaces and cuts it at 300 characters without splitting an emoji. The page shows it as text, never as markup.
- **Slowed a little:** one message every 0.6 seconds, and twelve in any 30 seconds. Past that the sender is asked to wait, and the others are not told.
- **Kept with the room:** the room keeps its last thirty messages, so a reload or a dropped connection brings them back, and messages you had not seen still count as new. Chat is cleared with the room and never goes into a saved game.
- **Typing:** keys typed in the chat never reach the table: an M doesn't switch the hints, and the arrows don't step a replay.
- **Privacy:** the Games Desk's note and the plugin's readme now say that chat messages go to the server, for the others in the room.
- **For developers:** the server handles `{t:'chat', text}` in `server/room.mjs` (`cleanChat`, the pace kept on each WebSocket's attachment, `meta.chat`) and sends `{t:'chat', msg}` to everyone, with the history in `welcome`. The page's side is `src/hall/23c-chat.js`. See the Chat section of [docs/online.md](docs/online.md).

## 0.64.0: Pachisi and Yut Nori for four, in two teams

- **Pachisi** seats two or four. At four, each player plays one colour from their own arm of the cross, and turns go anticlockwise round it. Yellow and blue (near and far) play cream and green, and a team wins when both its colours are home.
- **Yut Nori** seats two or four. At four, two teams, red and blue, take turns from one team to the other. As in the Korean game, each team shares its four pieces, and whoever throws moves any of them.
- **Both** take the Scribe or a friend in each seat, and play online at four with two, three or four people. Online, each Pachisi player sits at their own arm. At Yut Nori the red team sits on the near side and the blue team on the far side.
- **For developers:** both engines keep their pieces by team (`pos[team(s)]`), while a move's `pl` is its seat. The hall hands each move to the race presenter with the team as `pl` and the seat as `seat` (`teamPresenter`, `table-pachisi.js`). That is the last of the tables on the list where the number of players is now chosen.
- **Tests:** a Bézique rules test failed about one run in six. After a marriage in hearts, the draw that follows the meld can bring the other pack's king and queen of hearts, which are a marriage of their own. The test now checks that the king just married can't marry again.

## 0.63.1: A Gin Rummy fix online

- **Fixed (online Gin Rummy):** when both players passed on the opening upcard, the first player draws from the stock at once. The player who passed second was then told which card that was ("You draw from the stock: the king of clubs"). The draw is recorded as their pass, so they received the drawer's own note. Both players are now told only that the first player drew from the stock. The drawer sees the card arrive in their hand. This also means that at one screen, the draw after a double pass no longer names the card.
- **For developers:** a new online test passes twice on the upcard, with each seat drawing in turn, and checks that the passer is never told the drawn card. The card-view test now pairs each seat's event with its own move. It used to look the move up by its contents, and two alike moves in one batch could be matched wrongly (at Dominoes, a Scribe drawing tile after tile; at Faro, a punter coppering twice).

## 0.63.0: Faro for up to six punters, and online

- **Faro** seats one to six punters against the bank. One is the game as before, and stays the default.
  - **Every punter** has 50 checks and their own colour of checks on the one layout.
  - **Each bets in turn** (Done betting), and when the last has finished the turn is dealt.
  - **Every punter is paid** on the same two cards. At the turn, each may call it.
  - **At the end,** whoever finishes with the most checks has done best, and each is told how they did against the bank.
- **The Scribe or a friend** can punt in each seat. Scribe punters put a check or two on ranks with cards to come, copper now and then, and call the turn when it holds a pair.
- **Faro is online for the first time,** for two to six punters. Every punter sits on the layout's near side, and only the box is secret.
- **For developers:** an engine can give `playersDefault` when its table's own default is not two players. Faro's per-punter fields are arrays now: `checks[s]`, `bets[s][rank]`, `high[s]`, `called[s]`.

## 0.62.0: Primero for two to six

- **Primero** seats two to six. Two play the game as before. At three to six:
  - **Everyone** starts with 30 counters and antes one a hand.
  - **The vying** goes round the table from the dealer's left. It ends when everyone still in has answered the last vie. You may fold whenever you owe, and the last player left in takes the pot.
  - **Nobody may vie more** than every other player still in can meet. So nobody is ever all in, and there are no side pots.
  - **At the show,** the best hand of those still in takes the pot. Of equal hands, the one nearer the dealer's left wins.
  - **The game ends** after ten hands, with a player who runs out sitting out the rest. With "Until one is out" it ends when the first player has no counters left. Most counters wins.
- **The table:** the hands sit evenly round it, each purse in front of its player, with the stock, the pot and the discards in the middle. A folded hand is pushed in, face down.
- **Takes the Scribe or a friend** in each seat, and plays online at every size. The Scribe reckons its chance of beating everyone still in.

## 0.61.0: Pinochle for three and four

- **Pinochle** seats two, three or four. Two play the two-handed game as before. Three or four play **auction pinochle**:
  - **Three** play each for themselves: fifteen cards each and a widow of three.
  - **Four** play in partnerships, you and North against West and East: twelve cards each.
  - **The auction:** from the dealer's left, each bids (at least 200, up by tens) or passes and is out. The last left in takes it, at 200 if nobody bid.
  - **The widow:** at three, the bidder turns it up for everyone, takes it into the hand and buries three cards face down. They count for the bidder.
  - **The meld:** the bidder names trumps, and every hand's meld is counted at once, doubled melds included (a double run 1,500, double aces around 1,000).
  - **The play:** the bidder leads, and every trick is strict: follow suit and beat the winning card if you can; if you cannot follow, trump (over any trump already played) if you can.
  - **The score:** a side keeps its meld only if it takes a trick. The bidder's side must make its bid in meld and cards together, or the bid comes off its score.
- **Takes the Scribe or a friend** in each seat, and plays online at every size. With friends at the screen, the hand-off screen passes the device between them.
- **For developers:** the online card view for Pinochle hides every other hand, the widow until it is turned up, and the buried cards from everyone but the bidder. A room woken from storage now sets an engine's online flag before the deal, as a new room does, so its state comes back in the same order.
- **Fixed (online Cassino):** a card another player had picked up and then trailed or played reached your page as a card back, so your page had to lay the table out again after almost every such move. It now arrives face up, as it is on the table. (The server counted the picked card twice, once in the hand and once as picked.)

## 0.60.0: Hearts for three to six, Pope Joan for three to eight

- **Hearts** seats three, four, five or six, four by default. The pack deals evenly:
  - **Three:** the two of diamonds comes out, seventeen cards each.
  - **Five:** the two of spades comes out too, ten cards each.
  - **Six:** the threes of diamonds and spades come out as well, eight cards each.
  - **Passing:** with three or five there is no passing across, so the passes go left, right, then none.
- **Pope Joan** seats three to eight, four by default. The cards are dealt evenly round the players and the dead hand, which takes any left over and the turn-up. Everyone starts with thirty counters.
- **The table:** at every size the hands sit evenly round it, each named by its place: South, West, Northwest, North and so on.
- **Both** take the Scribe or a friend in each seat, and play online at every size, with two or more people. The online panel lists every size of table with every number of people, as at the race games.
- **For developers:** an engine can now give `seatCounts` (and `seatsDefault`) beside `seats`. The hall and the referee set `seats` before `init`, and `roundNames(n)` names the seats. The players test and the online tests play both tables at every size, and the card-view test keeps every other hand hidden at three, five, six and eight.

## 0.59.0: Cassino and Cribbage for three or four

- **Cassino** seats two, three or four:
  - **Three** play each for themselves.
  - **Four** play in partnerships, partners across the table (you and North against West and East). The partners' takings count together.
  - The deal's points go by side. Most cards and most spades score only for the one side with the most.
- **Cribbage** seats two, three or four:
  - **Three** get five cards each and lay one each for the crib. One more card from the pack makes the crib up to four.
  - **Four** play in partnerships with five cards each, one each to the crib, the partners pegging together.
  - **The play** goes round the table to the left. Those who can still play go on after a go, and the last to play pegs it.
  - **The show** counts from the dealer's left, then the dealer's hand, then the crib.
  - **The board** now has three tracks, one for each player or partnership.
- **Both** take the Scribe or a friend in each seat, and play online at every size. With friends at the screen, the hand-off screen passes the device between them.
- **For developers:** the online card views for Cassino and Cribbage hide every other seat's hand, however many there are. The card-table test plays both at three and four, and the players test plays both at every count. The Scribe at Cribbage no longer plans past a new deal.

## 0.58.0: Dominoes and Scopa for three or four

- **Dominoes** seats two to four. At three or four each player holds five tiles, and the hands lie round the table: left, far and right, with the boneyard in the far corner. Whoever goes out scores everyone else's pips. In a blocked hand, the fewest pips wins.
- **Scopa** seats two, three or four:
  - **Three** play each for themselves, three cards a deal.
  - **Four play scopone**, partners across the table: you and North against West and East, nine cards each and four on the table, one deal to a hand. The partners' takings count together.
  - The hand's points (most cards, most coins, the settebello, the primiera) go to the one side with the most, and a tie at the top scores nothing.
- **Both** take the Scribe or a friend in each seat, and play online at every size. With friends at the screen, the hand-off screen passes the device between them.
- **At the start of a game for more than two,** the first player is named ("The west Scribe moves first").
- **For developers:** the online card views for Dominoes and Scopa now hide every other seat's hand, however many there are. The card-table test plays both at three and four, and the players test plays both at every count.

## 0.57.0: Pass the device at the card tables and Mahjong

Friends can now share one screen at every card table and at Mahjong. A **hand-off screen** keeps each hand hidden.

- **Two-player card tables:** a friend can take the other side under **Opponent**. These are Gin Rummy, Écarté, Scopa, Cassino, Conquian, Piquet, Dominoes, Koi-koi, Tarocchi, Cribbage, Primero, Bézique and Pinochle.
- **Tables for three or four:** any seat beyond yours can go to a friend under **Seats**, with the Scribe in the rest. These are Hearts, Spades, Whist, Euchre, Bridge, Karnöffel, Ma Diao, Pope Joan, Skat, Ombre and Mahjong.
- **The hand-off screen:** before a person's turn, a screen covers the table ("Pass to North"). The next player taps "I am North: show my hand", and only then is their hand laid face up, from their side of the table.
- **The messages and the score bar** are written for whoever holds the device, as online: "Your turn", "your deadwood". At a table for three or four, every seat is named by its place (South, West, North, East), and a Scribe's seat is marked in the score bar.
- **Fixed:** at Hearts and other tables whose score line names every seat, the bar showed only two seats and then a stray entry ("North,0"). It now shows them all.
- **Tests:** a new browser test plays Gin Rummy with a friend. Before each turn the table is covered, and the hand shown is the hand of the player to move.

## 0.56.0: Chinese checkers for up to six, Halma for four, Dots and Boxes for four

- **Chinese checkers** seats two, three, four or six round the star. Three take every other point, four two pairs of facing points, six every point, and each player races for the point opposite. It is online for the first time, at every size, which leaves no board game that cannot be played online (79 online tables).
- **Halma** seats two or four: four play from the corners with 13 men each, on a board that now marks every corner's camps.
- **Dots and Boxes** seats two to four, each with their own colour of line and box.
- **Pass the device** at **Fox and Geese**, **Chaturaji** and **Four Seasons chess**. At the two boards for four, any army beyond yours may go to a friend at the screen, who throws (at Chaturaji) and moves for it. Every army is then named by its colour, as online.
- **Options asks three questions, in turn:**
  - **Players:** how many, where the game allows a choice.
  - **Play:** **Here** (the Scribe, or friends passing the device) or **Online** (friends on their own devices).
  - **Seats** (or **Opponent** at two): the Scribe or a friend for each seat beyond yours.
  At a card table the Seats row says the Scribe holds the other hands here; friends play those tables online.
- **The Scribe** at a table for more than two takes the move that carries its own pieces furthest, a little less carefully at the gentler levels. The search it uses at two weighs one side against the other, which does not fit a race of three or more.
- **Tests:** the players test now plays Chinese checkers, Halma and Dots and Boxes at every count above two. The online test seats every such table at every size. New browser tests: Chinese checkers for three with a friend, and Chaturaji with a friend in the black army.

## 0.55.0: Race and dice tables for three or four, online

The eight race and dice tables that seat two, three or four now do so online as well, with the Scribe in any seat no person takes. **The Landlord's Game** is online for the first time, which makes 78 online tables.

- **Opening a room:** at the Goose, Snakes and Ladders, the Mansion of Happiness, the Game of Life, Ludo, Hazard, Patolli and the Landlord's Game, the online panel's **Who plays** offers every size of table with every number of people (for example "4 players: 2 people, the Scribe in 2 seats"). It starts from the table's own Players row.
- **At the table:** every seat is named by its colour, for everyone alike, and a Scribe's seat as "the blue Scribe". Each player is told their colour when the game begins, and the score bar marks it "(you)". Two people at a table of four sit across from each other.
- **The Scribe on the server** now makes its own choices before the throw (Hazard's stake and main, the Landlord's lot tickets and the way out of jail), as it does at one screen.
- **For developers:** a room's settings carry `seats` (how many sit at the table) beside `players` (how many are people). The referee tells the engine the count before the deal, names the seats, and adds the winning seat to the result. A table that is not online any more leaves no `people` behind when it is played at one screen.
- **Tests:** the referee plays every such table at three and four with two, three and four people. A new browser test joins Ludo at a table of four as yellow, across the board from the host.

## 0.54.0: More players at the race and dice tables

Eight tables now seat two, three or four: **the Game of the Goose**, **Snakes and Ladders**, **the Mansion of Happiness**, **the Checkered Game of Life**, **the Landlord's Game**, **Ludo**, **Hazard** and **Patolli**.

- **Choosing:** Options at the table has a **Players** row (2, 3 or 4), remembered for each table. Beyond two, a **Seats** row gives each seat beyond yours to the Scribe or to a friend taking turns at the same screen. At two, the Opponent row works as before, and online play is still for two.
- **At the table:** every seat has its own colour, and the messages and the score line name each one: you, a friend by colour ("Green's turn"), or a Scribe by colour ("The blue Scribe throws again"). With friends at the screen and no Scribe, the Scribe's level is hidden. A game with a friend in any seat does not count toward your record.
- **The rules for more than two:**
  - **Ludo:** the corners fill clockwise, red, green, yellow, blue; at two, red and yellow face each other as before.
  - **Patolli:** each player enters at a centre house of their own. A dark house pays into the offerings, a completed circuit earns a treasure from every other player, and a player who cannot pay leaves the mat while the rest play on.
  - **Hazard:** every other player sets the caster's stake. The dice pass clockwise, and an empty purse leaves the table.
  - **The Game of Life:** the square marked Suicide puts that player out, and the rest play on.
  - **The Landlord's Game:** five lot tickets each at a table of four.
  - **The Goose, the Mansion, Snakes and Ladders:** land on another player and the usual swap or bump applies to whoever is there.
- **For developers:** an engine spreads `...PLAYERS` from `00-core.js` and gives `maxPlayers`. The hall sets `players` before `init`, and `pl` is the real seat. See [Rule engines](docs/engines.md).
- **Tests:** `tests/players.test.mjs` plays every such table to an end at every count, checks that every seat gets its turns, and checks that no message leaves a seat unnamed.

## 0.53.0: Print and play

Every playable table can now be printed and played at home: 81 PDFs, each on US Letter and on A4.

- **The link:** each playable placard has a **Print and play** link beside "Take a seat and play". It opens the PDF for your paper size (Letter where your browser's language suggests it, otherwise A4), and the small link beside it gives the other size. Each game page in the docs links both.
- **What's in each PDF:**
  - **A rules page:** the placard's history, what is in the file, what else you need, and the rules written for a real table rather than for the hall's buttons and Scribes.
  - **The board,** drawn at its full printed size. Where the start is not obvious (the chess family, tafl, xiangqi, jungle, rithmomachia and more), it shows the starting position in pale signs.
  - **Pieces to cut out,** labelled for each side. Shogi's and Reversi's are folded pairs, so they can be turned over.
  - **The cards and tiles:** every card or tile, from the hall's own card art, drawn at print size. The card games add a sheet of backs.
  - **The extras some games need:** the cribbage board, Pope Joan's staking board, the Faro layout with a case keeper, the Landlord's money and deeds, a teetotum for the Mansion of Happiness and the Game of Life, and counters for the stakes.
- **How they are made:** `tools/build-pnp.mjs` draws the boards in SVG and asks the hall, opened in Chromium, for its card and tile art at print size (`window.__archives.art`, in `?debug`). The Pages workflow builds the PDFs and publishes them under `print/`. The offline cache leaves them alone.
- **Tests:** a browser test checks that a playable placard links to both PDFs and that an exhibit on display does not.

## Documentation brought up to date (after 0.52.0)

The guides now describe online play as it is, at 77 tables for two to four people, and their counts match the code.

- **Game pages:** each playable table has an **Online with friends** row: for how many people, and whether a friend can sit as your partner. The index has an Online column and bar.
- **Visiting the Archives:** online play at the card tables and at the tables for three or four, with the choice of how many play and who partners whom.
- **Rule engines:** the online contract for tables for three or four (`seats`, `people`, `who(s)`, moves marked `auto`).
- **Architecture:** the server's files, and up-to-date file sizes and counts.
- **Roadmap:** the releases since 0.30 and the exhibit counts.
- **README:** 81 rule engines and 331 rule tests.

## 0.52.0: Mahjong, online

**Mahjong** can be played online by two, three or four people, with the Scribe playing any seat left over. That makes 77 online tables, and every table for more than two players is now online.

- **Each player at the front of the table.** The table turns so your own tiles stand at the near edge. The seats keep their wind names, and the felt shows where each player sits.
- **What stays secret.** Your tiles are yours alone, and nobody sees the wall. Discards and melds are face up, and every hand is shown when someone goes out.
- **Claims, in turn.** A claim on a discard is asked in order of precedence, one seat at a time: a win first (the nearest seat first), then a pung or kong, then a chow. The first seat to claim takes the tile. A seat with claims at two levels in a row is asked once, with every option it has.
- **Draws are made for you.** The referee now plays at once any move the rules make for a person (`auto`), such as a draw from the wall.
- **Tests:**
  - **Referee:** Mahjong is played out with two people (partners and opponents), three and four. No seat was ever sent a tile it had not seen, and the page landed on the server's state after every move.
  - **Server test:** plays it through the Worker with three people.
  - **Browser test:** joins as West and checks that your tiles stand in front of you and every other hand is backs.

## 0.51.0: Boards for four, online

**Chaturaji** and **Four Seasons Chess** can be played online by two, three or four people, with the Scribe moving any army left over. That makes 76 online tables.

- **Each player at their own side of the board.** The camera turns to each player's army: Chaturaji's armies go round clockwise, and Four Seasons' corners each sit by their player's left hand. The score bar lists your own army first.
- **Dice.** At Chaturaji each person throws their own two dice. The Scribe throws for its armies on the server, and its throws are shown to everyone.
- **Out, and the end.**
  - A person whose king (Chaturaji) or army (Four Seasons) is lost is out, and the others play on.
  - The last army standing wins.
  - If no person is left in the game, it ends at once, on points or on strength, rather than leaving the Scribe to play on alone.
  - A person with no move at Four Seasons is stalemated, and their army leaves the board, as the rules say.
- **Under the hood:**
  - the referee now throws the dice for the Scribe's seats;
  - a skipped turn at a table for more passes to the next seat, not "the other" one;
  - a board's presenter may say where each seat sits (`seatYaw`).
- **Tests:**
  - **Referee:** both boards played out with two, three and four people. The page landed on the server's state after every move.
  - **Server test:** plays each through the Worker.
  - **Browser test:** joins each across the board, checking the view and, at Chaturaji, throwing its own dice.

## 0.50.0: Every card table for three or four, online

Karnöffel, Ma Diao and Pope Joan (for four) and Skat and Ombre (for three) join Bridge, Spades, Hearts, Whist and Euchre online. That is every card table for more than two players, and 74 online tables in all.

- **Who plays.** As at the tables for four, the host chooses when opening the room. At Skat and Ombre two people sit side by side and the Scribe takes the third seat, or three people play.
- **Each table turns to its player.** The three-cornered table of Skat and Ombre turns a third of the way round for each seat, so your hand is always the near one. Ma Diao's and Pope Joan's square tables turn as the whist table does.
- **What stays secret:**
  - **Karnöffel:** partners still see each other's hands, as the old rules have it.
  - **Ma Diao:** a card played face down stays its player's secret, in the trick, in the tricks taken and in the last trick.
  - **Skat:** the skat stays face down until the deal is over, and so do the two cards the declarer lays away.
  - **Ombre:** the talon stays face down, and each player's discards are theirs alone.
  - **Pope Joan:** the dead hand stays face down.
- **The Scribe keeps its counsel.** The Scribe notes how high it means to bid at Skat, and which trumps it means to name at Ombre. Those notes are sent to nobody.
- **Under the hood:**
  - the five rules number seats as they are, and name them by place, once the server says which are people;
  - Ma Diao records who played each card of a trick and which were face up;
  - Skat and Ombre count every deal, thrown-in ones too (`shuffles`), so each deal draws fresh card backs;
  - a view may list a place card by card, where one place holds both seen and secret cards.
- **Tests:**
  - **Referee:** played four ways each, with no seat sent a card it hadn't seen. The page kept in step after 91–98% of moves.
  - **Server test:** plays each through the Worker with two, three or four people.
  - **Browser test:** joins each as the second person.

## 0.49.0: Tables for four, online

Bridge, Spades, Hearts, Whist and Euchre can now be played online by two, three or four people, with the Scribe in any seat left over. That makes 69 online tables.

- **Rooms with more seats.** At a table for four, the online panel asks who plays before you open the room: two people as partners (the default at a partnership game), two as opponents, three, or four. Send the code to each friend. The game begins when everyone has joined, the panel counts who is in, and anyone more is told the room is full.
- **The Scribe plays on the server.** Any seat without a person is played by the Scribe on the server, straight away, at its middle level. Only a person is ever asked to move, and nobody's page is sent the Scribe's cards.
- **Every seat sees its own hand in front of it.** The table turns for each player, with their partner across and their opponents to either side. Every other hand is card backs. At Bridge the dummy is laid face up for everyone at the opening lead, and declarer plays it, whether it's a person's or the Scribe's.
- **Seats by name.** Online, the messages name each seat by its place (South, West, North, East), since several people read the same words. Each player is told where they sit when the game begins, and the score bar marks their own side or seat. A win names the winning side, and says "You win" to the players on it.
- **Hearts** passes in turn: each person chooses their three cards, and the cards go across once everyone has chosen. You read the cards you received in your own prompt. Who passed what to whom is sent only to the passer and the receiver.
- **At the Games Desk** a room still seats two. Suggesting a table for four there asks whether your friend sits as partner or opponent, and the Scribe takes the other seats.
- **Under the hood:**
  - the rules of the five tables number seats as they are when the server says which are people (`g.people`);
  - the room keeps a seat map for any number of seats (`meta.seatMap`);
  - the referee plays the Scribe's seats (`scribe`);
  - a card table's view can send a place empty (`blank`).
  - Against the Scribe at one screen, nothing changes.
- **Tests:**
  - **Referee:** plays each table for four with two people as partners, two as opponents, three, and four. Over four games per table, no seat was sent a card it hadn't seen, and the page kept in step after 93–99% of moves.
  - **Server test:** plays Whist through with four people and Euchre with two opponents, part of Spades with two partners, Hearts with three and Bridge with two partners. The game never starts early, and a fifth person is turned away.
  - **Browser test:** joins each of the five as the partner across the table.

## 0.48.1: The second seat at the card tables

Found playing Scopa online on two phones.

- **Your hand is in front of you.** The second player's view was turned round to the far side, as at a board game, but a card table already lays each player's own hand on the near side. So the second player saw their hand from across the table. The view now stays on the near side at all thirteen online card tables. Board games still turn round.
- **Both players read the end of a hand, once.** The host read the scores twice: once in the last move's note, and again in the prompt to deal the next hand. The second player saw them only briefly before "Waiting for your friend…" replaced them. Now the other player's move stays above the waiting line or your own prompt, and a message never repeats what the note before it said.
- Tests:
  - the browser tests check that the second player's view is from their own hand's side at every card table;
  - a new test plays a Scopa hand to its end from each seat;
  - a unit test keeps the page's lists of online tables and card tables the same as the server's.

## 0.48.0: Every two-player card table online

Online play now reaches 64 tables, and every two-player card table is among them.

- **Four more card tables, each hand on its own device:** **Cribbage**, **Primero**, **Bézique** and **Pinochle**. As at the others, the server deals, and every card the other player may not see comes to your page as a back.
  - **Cribbage:** both players lay their own two cards for the crib, and each sees only their own two until the show. A player who can't play without passing 31 presses **Go**: online, the page can't tell whether the other player can still play. Against the Scribe the go is still said for you.
  - **Primero:** the cards you mark to exchange, and the ones you change away, stay hidden; the other player is told only how many you changed. Both hands turn up at the showdown.
  - **Bézique and Pinochle:** the two packs are told apart card by card, so a back always stands for one card. Melds lie face up, as at the table.
- **Cribbage keeps its crib apart until the show.** Each player's two now lie in their own place (`laid`), and become the crib when it is counted.
- **When the online server is out of date,** opening a room at a newer table says so: "The game server is older than this page…", rather than that the table can't be played online. The server's `/health` now lists the tables it plays.
- Tests: the hidden-card check plays each of the four tables out four times, with no card a player hasn't seen ever reaching them, and the page keeping in step after 87–93% of moves. The browser test joins each one as the second player.

## 0.47.0: Seven more tables online

Online play now reaches 60 tables.

- **Fox and Geese.** One player is the fox, the other the thirteen geese. In a Games Desk room the one who suggests the game is the fox; the geese move first.
- **Six more card tables, each hand on its own device:** **Cassino**, **Conquian**, **Piquet**, **Koi-koi**, **Tarocchi** and **Dominoes**. As at Gin, Écarté and Scopa, the server deals, and every card (or tile) the other player may not see comes to your page as a back.
  - **Cassino:** the card you pick before choosing what it does stays secret until you play it.
  - **Piquet:** the talon, each player's discards and the cards marked to exchange stay hidden. The declarations are made aloud, as at the table.
  - **Koi-koi:** both players are asked which of two cards to take, and whether to stop or call koi-koi. Until now only the first seat was asked, and the Scribe decided for itself.
  - **Dominoes:** only the drawer is told which tile came from the boneyard. Online, a player who draws goes on to play, whichever seat they sit in (until now, the second seat's turn ended after drawing).
- Rejoining partway through a game now lays out a Dominoes line and a Tarocchi trick and its piles, where before only the hands were laid out.
- Tests: the hidden-card check plays every one of these tables out four times, with no card a player hasn't seen ever reaching them. A new browser test joins each new card table as the second player and checks that only your own cards are faces.

## 0.46.0: Readable cards, which way to look, and Scopa online

- **Looking around turns the way you drag.** Drag right to look right, drag up to look up. Until now, dragging pulled the hall the other way, like moving a photo. If you prefer that, the **?** button in the hall now opens **Help and settings**, with the choice **Turns the way you drag** or **Pulls the hall**. Your browser remembers it, and the same panel still takes you to How to explore the hall.
- **The French cards have their pips.** The number cards show their pips as on a real pack: the six of spades has six spades, in two columns, with the lower ones upside down (before, every number card had one large pip, so a six could pass for an ace).
- **Every pack's corner indices are larger,** and the faces are drawn at one and a half times their old resolution, so a card can be read across the table without zooming in.
- **The card tables come in closer.** The view of a card table takes in less of the empty baize and is aimed a little toward your own hand, so the cards show about a fifth larger on a computer and a seventh larger on a phone. It still keeps every hand in sight and clear of the message at the foot of the screen. Zooming in works as before.
- **Playable cards keep their print.** The gold glow that marks what you can play is only a faint tint on a card, so the face doesn't wash out; the gold halo around it still marks it.
- **Scopa can be played online.** Each hand and the stock stay on their own side; every card played is face up, as at the table. It is in the Opponent row at the Scopa table and in the Games Desk's list. That makes 53 online tables.

## 0.45.0: The Games Desk

A place at the entrance to play online and to carry on saved games.

- **The Games Desk** stands on the left as you come in: a librarian's counter with a register of rooms and a brass bell, and a notice board behind it with the four steps of playing online. It is a stop on the rail, and its placard explains online play. **Open the Games Desk** on the placard, or the new people button at the top of the screen, opens its panel from anywhere.
- **Rooms where you choose the game together.** Open a room at the desk and send the code or link. Once your friend is in, either of you suggests any online table, with its size or rules. The other **Accepts** or **Declines**, and you can take a suggestion back until it is answered. A friend's suggestion opens the desk by itself, and the people button shows a dot. **Whoever suggests a game moves first.** When it ends, **Back to the room** returns to the desk to suggest the next. Leaving the table keeps the room open, and **Back to the table** returns to a game that is still on. A browser that was in a room within the day offers **Back to room …** after a reload.
- **Save to a file, carry on later.** The table's new **Save** button (in Options on a phone) saves the game to a file:
  - Against the Scribe or at one screen with a friend: at the start of a turn. At the desk, **Open a saved game…** puts it straight back on its table, as it was, with the same player to move.
  - Online: either player can save at any time. The file is **sealed**: the server compresses the whole game, encrypts it and signs it with a key only it holds, so the hidden cards stay hidden and a changed file is refused. Brought back to the desk, it is suggested to your friend (or waits for whoever joins a new room), and **each player sits in the seat they had**.
- A table's own **Online** button still opens a room for that table alone, as before.
- The server: rooms with no game (`POST /rooms {}`), messages to suggest, answer, take back, save and sync, room seats and game seats kept apart, and the sealing key (`SAVE_KEY`, or one the server makes for itself on first use). Nothing to set up on Cloudflare.
- Tests: the server plays a desk room end to end (no game until accepted, a decline, who moves first, a sealed save sent to the saver alone, a changed file refused, and the file carried on in a new room with the seats as they were). The hall accepts a friend's suggestion at the desk, saves, leaves and comes back, and carries the file on in a new room. Chess against the Scribe and Ur at one screen go to a file and come back.

## 0.44.0: The entrance hall's music, and the credits

A quieter welcome, and the bold theme saved for the end.

- **The entrance hall has music of its own**: soft and slow, after the calm travelling music of open-world role-playing games. Warm low strings, harp, flute and oboe, and a distant choir that hums and sings a little Latin. No drums or brass. Two takes (3:35, 3:28) fade in at your first click and take turns while you are at the entrance. Walking back to the entrance from a wing brings them back.
- **The credits.** **Roll the credits** on the lectern at the end of the hall, or at the foot of the soundtrack panel, rolls them over the hall like the end of a film. They list who the Archives were made for, every exhibit wing by wing, the soundtrack, and what the hall is built with. The roll takes about a hundred seconds and can be paused, scrolled or closed at any point. With reduced motion it stays still for you to scroll.
- **The main theme plays under the credits.** The orchestral overture that used to open the visit, now called Librarium (Main Theme), plays when the credits roll. Closing them crossfades back to the music of where you stand.
- The soundtrack panel lists sixteen pieces: the entrance hall, the six wings, and the main theme under Credits. `music/opening-*.mp3` are now `music/credits-*.mp3`.
- `tools/encode-music.mjs` skips masters that are missing, so one piece can be added or replaced on its own.

## 0.43.0: Online card tables, Gin Rummy and Écarté

The first card tables online. Each player's hand stays on their own device.

- **Gin Rummy and Écarté** offer **Online** in the Opponent row, beside the Scribe. Whichever seat you take, your own hand is face up on your side, and your friend's hand is card backs.
- **The other hand never reaches your device.** The server sends every card you may not see as a back: the other hand, the stock, face-down discards, and the cards your friend has marked to exchange. A back is a random number for one card for one deal, drawn afresh each deal, so it can't be read. Hidden hands are sorted by their backs, so where a card is played from tells you nothing.
- **Moves still animate.** When your friend plays a card, it is shown just before the move, so the table plays it as usual.
- **Notes stay private.** Only the player who drew blind is told the card; the other gets a note without it.
- **The guest can move first.** At Écarté the guest is the elder and opens the hand. The host's table now finishes laying out before it plays that move. Before this fix, the host's page could miss the move and wait for its friend forever.
- `docs/online.md` describes how a card table lists what each seat may see, and which tables come next.
- Tests: every card table is played out at random through the referee. The test checks that every field of the game is accounted for, and that no seat is ever sent a card it has not seen: by value, by back, in a move, or by name. The hall joins a gin room in the second seat and opens an Écarté room as host, and checks that the other hand and the stock are only ever backs.

## 0.42.0: Online play

Two people can now play from two devices. Fifty tables offer it: the board games and the race games that already seated two at one screen.

- **Play online** from the Opponent row: one player opens a room and sends its six-letter code or a link; the friend sits down across the table, with the camera on the far side and the messages turned round for them.
- **The server referees.** The game is kept on a small Cloudflare Worker, one Durable Object per room, on the free plan. It throws the dice, checks every move against the rules (the same `js/rules.js` as the page), and sends each player only their own view: the system the card tables will use to keep the other hand hidden.
- **Moves animate** as they do against the Scribe: each page plays the server's moves on its own copy of the game and then takes the server's state.
- **Dropped connections** reconnect by themselves, and a reload or the code again comes back to the same seat. Rooms clear a day after their last use.
- Online games don't count toward your record against the Scribe, with no hints or take-backs.
- The website and the WordPress plugin offer online play once given the server's address (`data-online`, or the shortcode's `online` attribute and the widget's **Online play server**). `docs/online.md` covers setting the server up on Cloudflare's free plan, where Cloudflare deploys it from `main` through its own GitHub connection; a workflow tests it on every change.
- Tests: the referee plays every online table out at random in Node (`npm test`), a local server plays whole games between two WebSocket players (`npm run test:online`), and the hall plays online in Chromium as host and as guest (`npm run test:online -- --e2e`).

## 0.41.0: The soundtrack panel

Every piece of the soundtrack, to pick from.

- **The music button opens a panel**: the piece playing with a bar to seek, Play and Pause (pause keeps your place, and is remembered), Previous and Next, and all fourteen pieces listed by wing with their lengths.
- **Follow the hall or In order.** A visit starts following the hall, as before. Picking a piece, Previous or Next plays the list in order from there, wherever you walk; Follow the hall goes back to the music of where you are.
- Esc or × closes the panel and the music carries on. On a phone the panel is full width.
- The browser tests' server answers byte ranges, as a host does, so music can seek in the tests.

## 0.40.0: The soundtrack

The Archives have music of their own: an opening theme and two pieces for each wing, made with Suno for Librarium Games.

- **The opening theme**, an orchestral overture with a male choir chanting original Latin, plays at your first click, tap or key. Coming back to the entrance from further in brings it back in a second take.
- **Each wing has two pieces** in the sound of its time and place: frame drum and oud for the first boards, guqin and lyre for strategy, hurdy-gurdy and lute for the courts, harpsichord and strings for the parlour tables, piano and clarinet for the modern board game, kora, koto and marimba for the games of the world. They take turns, and walking into another wing crossfades to its music.
- The music drops while you sit at a table or the tour reads aloud, and pauses with the tab.
- **A music button** (two notes, left of the speaker) turns it on and off, apart from the sound effects, and is remembered. Hover it for the name of the piece.
- The files stream as they play, nothing loads before, and they are MP3s of about 100 kbps levelled to one loudness: 20 MB for all fourteen. The WordPress plugin ships them; the service worker leaves them to the network. `tools/encode-music.mjs` remakes them from the masters.

## 0.39.0: The card room, part six

Four card games of the 19th and 20th centuries, two of them for four.

- **Écarté** (Wing IV, 19th century): the French game for two that gave the exchange its name. Propose or play, accept or refuse, discard and draw, then five tricks where you must head the trick if you can. A turned or held king of trumps scores, the vole scores double, and a player who played or refused and lost pays two.
- **Gin Rummy** (Wing V, 1909): ten cards, the upcard, a draw and a discard, and the knock. Your hand is laid out in its best melds as you play, the layoffs are found for you, and gin and undercuts score 25.
- **Contract Bridge** (Wing V, 1925): a full auction with doubles and redoubles, chosen as a level and then a strain; the dummy laid face up; and contract scoring with vulnerability, slams and honours. Chicago (four deals) or a rubber. When your side wins the contract you play both hands.
- **Spades** (Wing V, late 1930s): partnerships, bids from nil to thirteen, spades broken before they are led, bags, and the game to 500 or 250.
- The Scribe: a natural bidding system for bridge, aimed at the contract the partnership's points and fit call for; nil bids and bag-dodging at Spades; exact play of sampled deals at Écarté. At gin, Sharp plays as Fair: the look-ahead searches tried there played no better. Measured strengths are in the Scribe guide.
- 88 exhibits, 81 of them playable; 331 rules tests, and a browser test of the two-step bid.

## 0.38.0: The card room, part five

Four older card games, three of them with a board or a box of their own.

- **Primero** (Wing IV, 1526): the 16th-century vying game behind poker, in John Florio's English form for two. Two cards and a round of vying, two more, an exchange of up to two, and a last round where the rest (three counters) ends the vying. Hands from chorus and fluxus down to supremus, primero and numerus, with Cardano's values.
- **Faro** (Wing IV, 1688): bucking the tiger against the bank. Checks on a layout of spades, open or coppered, the high card bar, splits, and calling the turn, with a dealing box and a case keeper whose beads slide along as the ranks come out. The bank only deals, so there is no Scribe to set.
- **Pope Joan** (Wing IV, 1732): four players and a dead hand round a lacquered board of eight compartments. Runs play themselves out; you choose which suit to start, and the Pope, Matrimony and Intrigue pile up from deal to deal.
- **Ma Diao** (Wing VI, late Ming): the forty money cards of Cash, Strings, Myriads and Tens, drawn in our own style, on long narrow cards. A banker against three, eight tricks, no need to follow, and cards that cannot win go face down. Each player banks once.
- Chips and counters at these tables are one instanced mesh per table, so a full pot costs one draw call.
- The Scribe: sampling for Primero's betting and exchange; a coalition against the banker at Ma Diao; the longest run at Pope Joan; Sharp samples the unseen cards at all three. Measured strengths are in the Scribe guide.
- 84 exhibits, 77 of them playable; 320 rules tests. Placards checked against Wikipedia, pagat.com, David Parlett and The World of Playing Cards (docs/fact-check.md).

## 0.37.0: A faster hall

Drawn with a quarter to a third of the draw calls, following the threejs-performance skill from [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills).

- **Merged static meshes.** Once an exhibit is built, its static meshes that share a look become one mesh. The hall's shelves, sconces and frames are merged in 12 m stretches. Pieces, cards and anything a table moves are left alone. `?nomerge` turns it off.
- **Far exhibits hidden.** Exhibits 46 m or more away are hidden, where the fog has all but hidden them already, and the camera stops at 60 m.
- **Adaptive resolution.** When frames run slow, the pixel ratio steps down, to no lower than 0.75, and climbs back when they are quick again. `?fixedres` holds it still.
- **Less work each frame.** The dust drifts in its shader, the walk makes no new vectors, and the exhibits' invisible hit boxes are no longer drawn.
- **Measuring.** `node tools/profile-hall.mjs` reports draw calls, triangles, textures, render time and memory at seven places. A browser test keeps the wings under 800 draw calls. The debug API now exposes `renderer`, `scene`, `RES` and `mergeStats`.
- **Draw calls:** at the entrance, 1,319 down to 424; in Wing IV, 1,838 down to 453; in Wing VI, 969 down to 314. The before-and-after table is in the architecture guide.

## 0.36.0: The card room, part four

- **Skat** (Wing IV), from Altenburg around 1810.
  - Three-handed at a card table, with the auction as it is played: middlehand to forehand, then rearhand to the survivor.
  - Pick up the skat and lay two away, or play hand. Suit games, grand and null.
  - The jacks are top trumps, with matadors with or without, game, hand, schneider and schwarz.
  - Overbidding loses. Six or twelve deals.
- **Pinochle** (Wing V), bézique's American branch, two-handed.
  - Runs, marriages, the four kinds around, the pinochle and double pinochle, and the dix.
  - Card points, and the strict last twelve tricks.
- **Hearts** (Wing V), in its Black Lady form.
  - Four players, each for themselves. Pass three cards left, right, across, or none.
  - The two of clubs leads. No points on the first trick, and hearts can't be led until broken.
  - Hearts count 1 and the queen of spades 13. Shooting the moon gives everyone else 26.
- **A Scribe can open:** at Skat a Scribe may open the bidding, and at Hearts a Scribe may hold the two of clubs. Both tables now let the Scribe go first (a `first` getter on the engine).
- **The Scribe:** at Skat and Hearts, Sharp samples the hidden hands in play. Measured strength is in the Scribe guide.
- 80 exhibits, 73 of them playable. 309 rules tests.

## 0.35.0: The card room, part three

- **Karnöffel** (Wing III), the oldest card game whose rules can be pieced together, first named at Nördlingen in 1426.
  - Four seats in partnerships, with a 48-card German pack.
  - The lowest card turned up chooses the suit. In that suit a lowly Unter, the Karnöffel, beats everything, and the Devil, the Pope and the Emperor come next.
  - Nobody need follow suit, partners' hands are open to each other, and three tricks win the deal.
  - A reconstruction, and the placard says so.
- **Ombre** (Wing IV), the Spanish game of the 1600s and the first with bidding.
  - Three-handed at a three-cornered table: you against East and West, or with them against you.
  - Bid Entrada or Solo, name trumps, and exchange from the talon by marking cards.
  - The matadors (spadille, manille, basta) keep their old privilege.
  - Sacada, puesta and codille are paid in counters over 6 or 12 deals.
- **Cassino** (Wing IV), the English fishing game of 1792.
  - Pairing, combining, and builds that either player can take, raise or turn into a multiple build.
  - Big and little cassino. Sweeps are optional. Game to 21.
  - A card with only one play is played by clicking it; a card with several offers them as buttons.
- **Conquian** (Wing V), from Mexico City in 1857, the first of the rummies.
  - Ten cards each. The centre card is the only way to meld: use it, or turn it down.
  - Forcing, laying off, and going out by melding all eleven.
- The Pack switch works at all four tables. Card names in their choices are written out in words, so they change with the pack.
- The Scribe:
  - At Karnöffel, Sharp samples the unseen cards.
  - At Ombre, Sharp prices every bid by dealing the unseen cards and playing the hand out, and samples the hidden hands in play.
  - Measured strength is in the Scribe guide.
- 77 exhibits, 70 of them playable. 300 rules tests, twelve of them new.
- **Wing introductions:** each wing's introduction now lists every table in it. Wings III, IV and V had fallen behind since 0.32.

## Game by game (documentation, between 0.34.0 and 0.35.0)

- **A page for every exhibit** in `docs/games/`, 73 in all, with an index, each linked from the README. A page carries:
  - the placard and its facts, drawn as a mind map;
  - a diagram of a turn, written by hand for the 31 games whose turns are not a plain dice race or a plain move;
  - the rules as the table plays them, and the source they follow;
  - the rule choices, the options, and what the table offers (the Scribe, a friend, Undo, Hint, saved games, the Pack switch);
  - how the Scribe plays and how strong it measured;
  - its fact-check notes, and the files that make it.
- **The index** has the games by family as a mind map, how sure we are of the rules, what the tables offer, and a walk through each wing.
- **Generated from the code** by `npm run build:docs` (`tools/build-docs.mjs`). CI fails if a page falls out of date.
- **The other guides:**
  - The README's wing list was missing Scopa, Patience, Bézique and Euchre; it now names all 66 tables and links each to its page.
  - The Scribe guide covers Euchre, Bézique and Scopa, with Euchre's measured strength.
  - New diagrams in the fact-check, the sources and the development guide.

## 0.34.0: The card room, part two

- **Euchre** (Wing V), and how the Joker came into the pack. Four seats in two partnerships, with the Scribe as your partner and both opponents. You order up the turned card or name a suit, and may go alone. The bowers count as trumps, euchred makers lose 2, and the game is to 10. With the Joker it is played as the Best Bower, the top trump, or without it at 24 cards. The Joker gets a face of its own.
- **Patience** (Wing IV): Klondike, draw one or three, and the hall's first table with no Scribe. Undo and Hint are there, Give up ends the game, and a card with only one place to go goes there in one click. The placard runs from the first printed patience (1788) to Windows (1990).
- **Ganjifa** (Wing VI), on display: round lacquered cards in all eight Mughal suits, with the mir and the wazir, and two Dashavatara cards. Its rules of play aren't recorded well enough to set out a table, and the placard says so.
- **A lighter hall to draw.** The bookshelves are drawn one wing at a time, as they were meant to be: three.js never culls instanced meshes by default, so all six wings' books (about 1.1 million triangles) were being drawn every frame wherever you stood. At a table it is now about 150,000. Animations also keep to the clock on slow machines, instead of stretching a move over many slow frames. In the browser tests, the chess test takes 90 s instead of 240 s, and Dots and Boxes, which had started timing out, passes.
- 73 exhibits, 66 of them playable. Six new rules tests (Euchre's trump order, ordering up and scoring; Patience's building, turning over and recycling, and whole games), plus a Hint player that wins about a third of draw-one deals.

## 0.33.0: Every screen size

A layout audit at 16 screen sizes, from a 320 px phone to a 1920 px desktop in both orientations (`tools/audit-layout.mjs`), and fixes for what it found:

- **Panels can always be closed.** On phones, and on iPads in portrait, the Rules and Moves panels opened over the controls that closed them. Now they fit between the play screen's bars, measured as they are, and each has its own × button.
- **A compact play screen** on phones and short landscape screens. The top bar keeps the table's name, the score, Options and Leave. The Scribe's level, the game and Pack switches, Moves, Hints and Rules fold into an Options sheet that wraps instead of running off the edge. Before, Piquet's and Bézique's switches ran off the screen.
- **The sound and full-screen buttons** no longer sit on top of "Leave the table" at every size. While you play, the help button goes, since Rules does its job.
- **The guide's card** sits above the bottom bar instead of covering Undo and Hint.
- **The index and the passport** fit above the bottom bar instead of running under the wing tabs. The placard steps aside while they are open.
- **Placards:** the first line no longer runs under the Read aloud button.
- **The bottom bar** wraps on narrow phones instead of pushing Hint off the edge.

## 0.32.0: The card room

New in Wing IV, from a study of the World of Playing Cards archive (wopc.co.uk):

- **Scopa**, the Italian fishing game, to 11 or 21. Take a card of the same value, or cards that add up to it, and sweep the table for a scopa. Played with a 40-card Italian pack.
- **Bézique**, two-handed with two packs: tricks, melds (bézique, marriages, the sequence, fours), the seven of trumps, brisques, and a strict last eight tricks. To 1,000, or one deal.
- **The Pack switch** at every card table (Piquet, Whist, Cribbage, Scopa, Bézique) redraws the cards in French, German, Swiss or Latin suits, with court figures, and the messages name the cards to match. Nothing restarts.
- **Court Cards**, an easel of kings, an Ober and a double-ended queen: how the English courts came from Rouen around 1565, the French court names, and the packs that have no queen.
- **Cards Not for Playing**, a case of cards put to other uses: New France's card money (1685), Grace's Card, a Philadelphia admission card (1765), Voltaire's note and an invitation.
- Every card face is now drawn by one painter in any of the four suit systems, with court figures instead of bare letters.
- 70 exhibits, 64 of them playable. Rules tests cover the new captures, sweeps, melds and the strict close.

## 0.31.0: Hints you can turn off

- **Hints on or off.** A Hints button beside Rules, or the M key, turns the move marks off for a bare board. The ring under your pointer, the one the arrow keys reach and the Hint button's pick still light up, and clicking a square still plays. The setting is remembered for every table.
- **Browser tests:** the Bao test has time for its screenshot, which ran past the five-minute limit in CI.

## 0.30.0: Foundations, clearer marks, fewer gaps

- **Clearer marks at every table.**
  - Every square you can move to has a bolder gold ring, sitting on a dark band, over a faint gold wash. The marks no longer fade into pale boards.
  - Every piece you can move has a ring at its foot as well as its glow. The glow alone hardly showed on white pieces.
  - At Go, Gomoku and Hex, where nearly every point is a move, the marks stay lighter so the board still shows.
- **The Scribe searches about twice as fast** at the same depth: each move after the first only has to prove it can beat the best so far. Over 16 Sharp games against the old Sharp at chess, xiangqi, janggi and Brandubh, the new one won 9, lost 5 and drew 2.
- **Hints at the dice tables** (Ur, Senet, Tables, Nard, Duodecim scripta, Yut, Pachisi, Ludo, Patolli, Tâb, Hounds and Jackals, the Checkered Game of Life): the best use of your throw.
- **Pass-and-play at Hazard and the Landlord's Game.**
- **The guide** now covers Shogi, Go, Patolli and Piquet too.
- **A lamp over your table.** When you sit down, a warm light comes up over the board and the hall's candles ease back, so the pieces and the move marks stand out. Leave the table and the hall comes back up.
- **Placards fact-checked** (see `docs/fact-check.md`). Etteilla read ordinary cards in 1770 and turned to the tarot in 1783; most Indus dice put one opposite two; the liubo rule slips came from a tomb opened in 2015 and were reported in 2019; the Goose has a goose every four or five squares; Kendall's Senet rules date from 1978.

- **The Scribe thinks in a background worker.** The hall no longer freezes while Sharp looks ahead, at every search table and for hints. In a test, the page answered 158 timer ticks during a 1.6-second Sharp search, against 11 before. If a worker cannot start, the Scribe thinks on the page as before.
- **Faster start.** Exhibits near you are built before the hall appears; the rest are built a slice at a time while you look around. In the test browser the first view came in about half the time (20 seconds down to 10).
- **The code is split into small files:** `src/rules/` (one per game) and `src/hall/` (the systems, each exhibit's model, each table's presenter). `npm run build:js` joins them into the two files the page loads, and CI checks the two stay in step.
- **Browser tests in the repo** (`npm run test:e2e`, and a CI job that keeps the screenshots). They cover:
  - the hall and the passport
  - the Scribe's worker, Undo, the move list and a resumed game at chess
  - a full game and its replay at Dots and Boxes
  - pass-and-play at Ur
  - the guide at Bao
  - the single-file build

## 0.29.0: Learning the games

- **Hints that explain themselves:** the Hint now says why its move is good. It might win, take something (in the table's own words), give check, make a mill, open a road for your king, or leave the Scribe nothing to take.
- **Moves:** a list of the game so far beside the board, at every table that has Undo. Squares are named from your side (a1 at your near left). International draughts uses its 1–50 numbers, and × marks a capture.
- **Replay the game** from the card at the end of a game: step through it move by move, with the last move marked on the board.
- **A guide for first games** at Rithmomachia, Bao and Mahjong: a few short notes at the right moments. It switches off with one button, and on again from the rules panel.

## 0.28.0: Undo and saves everywhere, dice pass-and-play, sharper Scribes

- **Undo at every two-player table** without dice or hidden cards. Go, Shogi (with pieces in hand), Morris and Morabaraba, the tafl games, Fox and Geese, Dots and Boxes, Alquerque, Kōnane, Fanorona, Bao, Chinese checkers, Hex, Gomoku, Seega, Bagh-chal and Latrunculi now rebuild their pieces from the game's state, taken pieces laid out beside the board.
- **Saved games at all of those tables**, and at Mahjong (kept when it is your turn to discard).
- **Pass-and-play at fifteen dice tables**: Senet, Ur, Tables, the Goose, Snakes and Ladders, Yut Nori, Pachisi, Ludo, Tâb, Hounds and Jackals, Patolli, the Mansion of Happiness, the Checkered Game of Life, Nard and Duodecim scripta. Each player throws for themselves.
- **Sharper Scribes:** at Latrunculi the search now plays out captures before it judges a position (the new Sharp beat the old one 7–0, with 7 draws). At Hanafuda, Sharp weighs what each play leaves on the field for you; it now wins 53% of games against Fair, up from about even.
- Brandubh's attackers value the squares diagonally in from each corner and see when the king is one move from escaping. The defenders still win most games.
- Janggi always offers a move when only a pass is left.
- Undo finishes any running animation before it rebuilds the table. Draughts and International draughts lay taken pieces on the correct side.
- 4 new rule tests (275 in all).

## 0.27.0: A guided tour, the passport, International draughts and Hnefatafl

- **Guided tour:** a **Tour** button on the bar walks you through the hall from wherever you stand, stopping at each exhibit. With sound on, the Archives read each placard aloud; with sound off, each stop waits long enough to read it. Walk off on your own, pick another exhibit, press Esc or sit down to play, and the tour stops.
- **Read aloud:** every placard has a **Read aloud** button, using your device's own speech voices.
- **Passport:** a **Passport** button opens a page of stamps, one for every exhibit, wing by wing: a ring once you have visited it, and a seal once you have beaten the Scribe there, in bronze, silver or gold for Gentle, Fair or Sharp.
- **International draughts** (Wing IV): twenty men a side on the ten-square board, with flying kings and the rule that you must take the most pieces you can. The squares carry their numbers, 1 to 50.
- **Hnefatafl** (Wing II), the Viking king's table, on an 11 × 11 board as a labelled modern reconstruction: the Copenhagen rules of 2012, without the shieldwall and the exit fort. Escape to a corner; the attackers win by taking the king or ringing in his whole army.
- Both new games offer pass-and-play, saved games, Hint and Undo.
- 8 new rule tests (271 in all).

## 0.26.0: Hints, undo, Nard, Duodecim scripta and Hanafuda

- **Hint:** at every table without dice or hidden cards, plus Whist, a **Hint** button asks the Sharp Scribe what it would play in your seat and lights that move. You can play it or ignore it.
- **Undo:** at 17 tables (the chess family, draughts, Tablut, Halma, Reversi, Rithmomachia, Jungle, Mū tōrere, Oware and Kalah), **Undo** takes the board back to the start of your previous turn.
- **Nard** (Wing VI): long nard on a tables board. All fifteen checkers start on the head, both sides run counterclockwise, nobody hits, only one checker may leave the head each turn, and there is no wall of six with every enemy checker behind it.
- **Duodecim scripta** (Wing II), the Roman game of twelve lines, as a labelled modern reconstruction after Austin and Murray, in the Getty Museum's version. The board carries the famous inscription LEVATE DALOCV, LVDERE NESCIS, IDIOTA RECEDE.
- **Hanafuda** (Wing VI): koi-koi with 48 flower cards drawn in our own style. It has yaku, the koi-koi gamble, the doubling at 7, and games of 3, 6 or 12 months.
- Draughts lays out its kings and taken pieces correctly when a game is resumed or taken back.
- 5 new rule tests (263 in all).

## 0.25.0: Pass-and-play, saved games and keyboard play

- **Play a friend:** at 32 two-player tables with nothing hidden (the chess family, Go, draughts, the mancala games, tafl and more), an **Opponent** switch above the board seats a second visitor in the Scribe's place. Turns alternate on one screen, messages name "your friend", and these games stay out of your record against the Scribe.
- **Saved games:** long games against the Scribe (the chess family, draughts, Tablut, Halma, Reversi, Rithmomachia, Whist and Piquet) are saved in your browser at the start of each of your turns, and are back on the table when you sit down again. A **New game** button starts afresh.
- **Keyboard play:** at any table the arrow keys step through what you can move, then where it can go, and Enter plays it. A screen reader hears each step ("Piece 3 of 12", or the card's name). The rules panel says how.
- **Rithmomachia** is seen from higher up, so its long board is less foreshortened and the whole of it fits on screen. Zoom in to read the numbers on small screens.

## 0.24.0: Medieval chess, Courier chess, Hazard and Piquet

- **The Lewis Chessmen** (Wing III) are playable: chess as Europe played it around 1200, as a modern reconstruction after H. J. R. Murray (shatranj's moves under European names, only checkmate wins). A checkered board appears on the velvet, and the game uses Lewis-style figures, our own carvings.
- **Courier chess** (Wing III), a new exhibit: the German chess on twelve files known by 1202, as Selenus described it in 1616. It adds the courier, the sage and the schleich, and the old opening leaps are already made.
- **Hazard** at the first dice (Wing I): the medieval two-dice game, with stakes, a main from 5 to 9, nicks, outs and the chance. The caster keeps the dice until losing three times running.
- **Piquet** at the playing cards (Wing III): the 32-card game recorded by 1535. It has the exchange, point, sequence and sets, pique, repique and capot, and a partie of six deals (or two).
- Every exhibit in Wings III to VI is now playable.
- 7 new rule tests (257 in all).

## 0.23.0: Jungle, Chaturanga, Rithmomachia and Whist

- **Jungle** (dou shou qi, Wing VI): eight ranked animals a side on a 7 × 9 board with two rivers. The rat swims and kills the elephant, the lion and tiger leap the water unless a rat blocks them, traps strip an animal of its rank, and you win by walking into the Scribe's den.
- **Chaturanga** (Wing III) is now playable, as a modern reconstruction after H. J. R. Murray: shatranj's rules under the Sanskrit names, with the gaja leaping two squares diagonally. The placard and the line by the play button say so.
- **Rithmomachia** (Wing III), the medieval philosophers' battle of numbers, as a modern reconstruction: Claude de Boissière's array and moves of 1556 on an 8 × 16 board, with the four classic captures (meeting, assault, ambuscade and siege). Take the pyramid or five pieces to win.
- **Whist** (Wing IV): short whist to 5 points, with honours. You sit South with a Scribe as your partner, North, against two more Scribes.
- Every exhibit in Wings IV, V and VI is playable.
- 13 new rule tests (250 in all).

## 0.22.1: Hex

- In Hex you always move first, and the swap rule is now an option, off by default, so the first move stays yours. Turn it on above the board for an even game. Tables can now offer on-off rules like this beside their variants.

## 0.22.0: The Mansion of Happiness and the Checkered Game of Life

- **The Mansion of Happiness** (Wing V) is playable. Every one of its 67 squares was read from a scan of the 1843 W. & S. B. Ives board, and the game follows the seventeen rules printed with it: thirteen virtues that advance six, four vices that send you back, crimes punished at the Water, Poverty, the Whipping Post, the Pillory and the Stocks, a month in the House of Correction for a Cheat and two in Prison for a Robber, and an exact spin to reach the Mansion. A newly drawn spiral board names each square, and the teetotum has its own face.
- **The Checkered Game of Life** (Wing V) is playable on the board of the Milton Bradley Co. edition of about 1911, read from a scan, with the rules of Bradley's 1866 patent: the pale squares only, pointing hands that carry you on, points to 100, Jail, Prison and Speculation. What each spin allows follows a modern reproduction, and the placard says so. Every exhibit in Wing V is now playable.
- 6 new rule tests (236 in all).

## 0.21.0: Three modern reconstructions

Three exhibits whose rules are lost or only partly recorded are now playable. Each placard says plainly that the table plays a modern reconstruction and whose, and a line beside the "Take a seat and play" button repeats it.

- **Hounds and Jackals** (Wing I): Howard Carter's reconstruction of 1912. Five pins a side race up their own tracks; the lines from 20 to 6 and 10 to 8 send a pin back, and the "good" holes 15 and 25 give another throw.
- **Ludus latrunculorum** (Wing II): the "Piso" rules of the Locus Ludi project (University of Fribourg). Twenty glass counters each, placed one at a time, then stepped; a counter trapped between two enemies is taken.
- **Patolli** (Wing II): the reconstruction most often given today, from Diego Durán's account. Six markers and six treasures each, five beans, captures in the centre, treasure paid on the dark houses.
- Placards can show a note beside the play button.
- Fixed: Tâb printed "undefined" after a throw that earns another.
- 9 new rule tests (230 in all).

## 0.20.0: Seega, Tâb, Bagh-chal and Four Seasons chess

- **Seega** (Wing VI): Edward Lane's five-cup game from Egypt (1836). Twelve stones each placed two at a time, a first move into the centre, pincer captures that chain, and a way opened for a player who is boxed in.
- **Tâb** (Wing VI): Lane's race-and-capture game on four rows of nine, with four palm-stick dice. A piece needs a tâb to set out, and may raid the enemy's home row once.
- **Bagh-chal** (Wing VI): Nepal's four tigers against twenty goats on the alquerque board. Lead either side; positions may not repeat once the goats are down.
- **Four Seasons chess** (Wing III): Alfonso X's chess for four (1283), against three Scribes. An army in each corner, alfils that leap, no leaving your king in check, and a mated army passing to the player who mated it.
- The turn loop lets several Scribes take turns in games without dice too, and names whoever moves first.
- 16 new rule tests (221 in all).

## 0.19.0: Chaturaji

- **Chaturaji** (Wing III): chess for four with dice, as al-Biruni described it about 1030 and H. J. R. Murray read him. You play yellow against three Scribes, Black, Red and Green, each for itself. Two dice name the pieces that may move; kings can be taken; captures score; a boat that completes a square of four boats takes the other three. Take all three kings, or be the last king standing, to win.
- The turn loop can now hand the turn round several Scribes (`passTurn`, `ended`, `scribeName`), names whichever Scribe is at play, and shows every player's score.
- The Chaturanga placard points to its four-handed relative, and the plugin's exhibit list includes it.
- 10 new rule tests (205 in all).

## 0.18.1: Documentation

- The README is now a front page, and the documentation lives in `docs/`: a visitor guide, the exhibits by wing, the Scribe, architecture, the rule-engine contract, the WordPress plugin, development, sources and the roadmap.
- 31 Mermaid diagrams: the hall, a timeline for each wing, the module map, the turn sequence, the table phases, the engine and presenter contract, the Scribe's search, the plugin's loading and input checks, the test and CI pipelines, and how the Archives grew.
- Corrected counts throughout: 52 exhibits, 39 of them playable.
- The plugin's exhibit list (the Elementor dropdown) is grouped by wing again, and its readme lists every table.

## 0.18.0: Ludo, Janggi and Morabaraba

- **Ludo** (Wing IV): the 1896 game from Pachisi, red against yellow on the classic cross, with one die.
- **Janggi** (Wing VI): Korean chess on a riverless board with octagonal pieces in three sizes, passing, and bikjang decided on points.
- **Morabaraba** (Wing VI): southern Africa's mill game, with twelve cows and the diagonals. Nine Men's Morris and Morabaraba now share one engine and one table.

## 0.17.0: Four more tables

- **Cribbage** (Wing IV): two-player six-card cribbage with the crib, the starter, the play and the show all scored for you, and pegs that leapfrog along a cribbage board. To 61, or 121.
- **Tablut** (Wing IV): Linnaeus's Lapland tafl of 1732, on a board of reindeer hide. You command the king and his Swedes.
- **Kalah** (Wing V): William Champion's mancala of 1940, from Holbrook, Massachusetts, with 3, 4 or 6 seeds a pit.
- **Makruk** (Wing VI): Thai chess, with cowrie-shell pawns, promotion on the sixth rank and the endgame counts.

## 0.16.0: Four new tables

- **Dominoes** (Wing IV): the two-player Draw game with a double-six set, the Scribe's hand face away from you and the boneyard face down.
- **Chinese checkers** (Wing V): Stern-Halma's star of 121 holes, ten marbles each, with chains of hops.
- **Hex** (Wing V): Piet Hein's and John Nash's game on 7 × 7, 9 × 9 or 11 × 11, with the swap rule. The Scribe uses Monte Carlo search.
- **Gomoku** (Wing VI): five in a row on a 15 × 15 board. Sharp hunts for wins by continuous fours.

## 0.15.0: Archives all the way down, and the Landlord's Game

- **The Landlord's Game** is playable. The board is redrawn from Lizzie Magie's 1904 patent, space for space, and the table plays the patent's rules against the Scribe: lot tickets, buying and renting, wages from Mother Earth, taxes on necessities, luxuries, franchises, railroads, jail, Bank notes and the poorhouse. Three rounds by default, five as in the patent.
- Dice games can now offer choices before the throw (buying lot tickets, paying a jail fine), and a dice game can decide its winner by score at the end.
- The rename is complete: the shortcode is now `[librarium_archives]`, the plugin is `librarium-archives` (`librarium-archives.zip`), the files are `js/archives.js` and `css/archives.css`, and the repository is `CptNope/Librarium-Archives`. Visitor progress is saved under `librarium.archives.v1`. Nothing was live yet, so there is no migration.

## 0.14.1: The Librarium Archives

- The hall is renamed from the Museum of Play to the **Librarium Archives**, on the sign, the loading screen, the wing banners, the WordPress plugin and its Elementor widget. 
- "Museum rule" is now "house rule" in the rules panels.

## 0.14.0: A table of four, and Bao

- **Mahjong** is playable. You sit at East with three Scribes at the other winds. Claim discards for pungs, kongs and chows (from your left), declare concealed kongs, and go out with four sets and a pair, seven pairs or the thirteen orphans. The tiles are drawn with their faces, and your hand shows how many tiles you are from ready.
- **Bao** is playable as Bao la Kujifunza, the learners' game, with captures sown from the ends of the row and relay sowing.
- Moves that have no piece to click, such as Mahjong's claims, now show as buttons above the message bar.

## 0.13.0: Known rules, now playable

- Four exhibits whose rules are known can now be played:
  - **Chess** at the New Queen: modern rules with castling, en passant and promotion. The move generator is checked against the standard perft counts.
  - **Shogi**, with drops. Captured pieces wait in your hand beside the board.
  - **Yut Nori**, with the four sticks, the shortcuts, stacking and extra throws.
  - **Pachisi** for two, each side playing a pair of partner colours, with cowrie throws, graces and castles. You can pick a short or a full game.
- Fixed the Pachisi board: the side castles now sit four squares in from the outer end, as the sources describe.
- The dice tray shows cowries for Pachisi and names Yut Nori's throws (do, gae, geol, yut, mo).

## 0.12.0: Wing VI, Games of the World

- A sixth wing, through a fifth arch, for games from the Pacific, Africa and East Asia. The closing lectern now stands at its end.
- Three new tables:
  - **Mū tōrere** (Māori), on a star of eight arms. Block the Scribe to win.
  - **Kōnane** (Hawaiʻi), on a stone papamū. Every move is a capture by jumping.
  - **Fanorona** (Madagascar), with approach and withdrawal captures and capture chains. A new **Stop** button ends a chain early.
- Three new displays: **Shogi** in its opening position, **Yut Nori** with its four sticks, and **Bao** with the square nyumba.
- The navigation gains a sixth wing tab.

## 0.11.0: New navigation

- The bar along the bottom is rebuilt for five wings. **Wing tabs** (I to V) jump to each wing's entrance; the strip shows only the exhibits of the wing you are in, marks the tables you can play, and follows you as you walk; **‹ ›** (or **[ ]** on a keyboard) step through the exhibits in order, across wings.
- **All exhibits** opens an index of every exhibit grouped by wing, with search (titles, places, dates and facts; Enter goes to the first match), filters for playable tables and exhibits you have not visited, and how many you have seen in each wing.
- On phones the bar takes two rows, and the exhibit card and joystick sit above it.

## 0.10.0: Sound, tarocchi and a bigger grid

- **Sound**, all synthesized in the browser: throwing sticks, dice, pieces, Go stones, pencil lines, cards, a chime at the end of a game, and a soft room tone with candle crackle. A speaker button mutes it and is remembered.
- **Tarocchi for two** is playable at the tarot exhibit in Wing III: follow suit, trump if you cannot, the Fool as an excuse, and points for court cards and the great trumps. The easel is put away while you play.
- **Dots and Boxes** can be played on a 5 × 5 grid, using a new variant picker on the table.
- Fixed: a move with no spot of its own no longer stops the table from showing the next prompt.

## 0.9.0: Halma, Go and a backfill of the wings

- **Halma** is now playable: two players, 19 men each, with chains of leaps and the rule against blocking a camp.
- **Go** is playable on a 9 × 9 board, with Chinese area scoring and a komi of 7. The Scribe plays it with Monte Carlo tree search, and the table has a Pass button. The Han-style 17 × 17 board returns when you leave.
- Seven new exhibits fill gaps in the wings:
  - Wing I: **the first dice**, from the Burnt City and the Indus Valley.
  - Wing II: **Petteia**, **Liubo** and **Patolli** on display, and **Alquerque**, the parent of draughts, to play.
  - Wing III: **Xiangqi** (Chinese chess), to play.
  - Wing IV: **Snakes and Ladders**, the Indian game of knowledge, to play.
- The hall now lays itself out: exhibits are spaced by their order in each wing, so new games no longer need hand-placed positions.

## 0.8.0: Wing V

- New wing, **The Modern Board Game** (c. 1840 to today), through a fourth open arch.
- Two new playable tables:
  - **Reversi**: the disc-flipping game of 1883, from the Othello opening. Passes are automatic.
  - **Dots and Boxes**: a 4 × 4 grid of boxes. Close a box to draw again. The Scribe solves the endgame exactly at Fair and Sharp.
- Four new display exhibits: **The Mansion of Happiness** (1843), **The Checkered Game of Life** (1860), **Halma** and **the Landlord's Game** (Lizzie Magie's 1904 patent).
- The closing lectern now lists Librarium's own games with links, and the end arch reads *Different fables for different tables*.

## 0.7.0: Wing IV

- New wing, **Printed Boards and Parlour Tables** (c. 1300–1900), through a third open arch.
- Three new playable tables:
  - **Fox and Geese**: you are the fox, the Scribe herds 13 geese. Includes a house rule so every game ends.
  - **Draughts**: English draughts, with compulsory multi-jump captures and crowning.
  - **The Game of the Goose**: a 63-square spiral race with geese, the Bridge, Inn, Well, Maze, Prison and Death.
- Three new display exhibits: **The New Queen** (chess after c. 1475, with the old firzan beside the new queen), **Pachisi** on a cloth cross with cowrie shells, and **Mahjong** tiles.
- The table can now skip a player's turn (the Goose's Inn, Well and Prison), moves the piece automatically when a throw allows only one move, and shows a lone piece's rings straight away.
- Longer move notes stay on screen long enough to read.

## 0.6.0: Touch controls

- **Walking joystick** on touch screens: push up or down to walk, left or right to turn.
- **Tap (or click) the floor** to walk to that spot, with a ripple where you tapped.
- **Pinch to zoom** in the hall and at every table. At a zoomed-in table, drag with one or two fingers to pan around the board; pieces stay tappable while zoomed and panned.
- **Mouse wheel and trackpad pinch** zoom on desktop. Embedded in a page, a plain wheel still scrolls the page and Ctrl + wheel zooms.
- Safari's own page zoom no longer fights the museum's pinch, and double-tap page zoom is off on the museum's buttons.
- On phones, walking up to an exhibit lights it on the timeline instead of opening a card over the view.
- Instructions on the entrance card and hint match the device: touch or mouse and keyboard.

## 0.5.0: WordPress plugin

- **WordPress plugin** (`librarium-museum.zip`, built by CI): `[librarium_museum]` shortcode with `height`, `start` and `shop_url`, a **Librarium Archives** Elementor widget with the same settings, assets loaded only where the museum appears, and three.js bundled.
- **Embedded mode:** the museum can live in a box inside any page. It sizes from its box, the phone layout follows the box width, it only takes the keyboard while in use, and the timeline no longer scrolls the host page.
- **Full-screen button** on the standalone page and when embedded.
- **Scoped styles:** every rule now lives under `#lm-app` and every id is prefixed `lm-`, so themes and the museum can't restyle each other.
- `embed-demo.html`: a stand-in WordPress page for checking the embedded mode.
- PHP render tests for the shortcode, including rejection of unsafe heights, unknown exhibits and `javascript:` links.

## 0.4.0: Refinements

- **Scribe levels:** Gentle, Fair and Sharp, chosen from the table's HUD and remembered. Strategy games now search with iterative deepening inside a per-level time budget, and stop as soon as the budget is spent, so phones never stall.
- **Last move:** ember marks show where the Scribe's last move came from and went to; they clear when you move.
- **Rules on first visit:** each table opens its rules the first time you sit down, with a "Got it" button.
- **Visitor progress:** visited exhibits are marked on the timeline, and each table keeps your win/loss/draw record, shown on its placard and after every game. Stored in the browser only.
- **Fix:** the Scribe no longer waits for an animation frame before thinking, so a game left in a background tab carries on instead of pausing.
- New tests for levels: the Scribe stays within its budget at every level and never leaves the board changed after thinking.

## 0.3.0: Wing III

- New wing, **Kings, Cards and Courts**, through a second open arch.
- Two new playable tables: **Tables** (modern backgammon rules, without the cube) and **Shatranj** (medieval Islamic chess, with stalemate and bare-king wins).
- Four new display exhibits: **Chaturanga** on an ashtapada board with elephants, chariots, horses and foot soldiers; simplified **Lewis Chessmen** figures; **Playing Cards** from China, Mamluk Egypt and early Europe; and gilded **Tarot** trumps. All card faces and figures are new designs, not copies of surviving pieces.
- Dice games can now take several moves per throw, offered one die at a time, and the Scribe plays a whole turn as a plan.
- Two-dice faces in the HUD, and Tables shows pip counts.
- The hall's books are split into one mesh per wing so out-of-view wings are skipped.
- Debug mode gains a fallback ticker for hidden tabs and a `snap()` helper.

## 0.2.0: Wing II

- New wing, **Strategy Takes the Table**, through an open arch at the end of Wing I.
- Three new playable tables against the Scribe: **Nine Men's Morris**, **Oware** and **Brandubh**.
- Two new display exhibits: **Weiqi (Go)** on a 17 × 17 Han-style board, and **Ludus latrunculorum** with glass counters.
- Shared negamax AI with alpha-beta pruning for the strategy games.
- The play table now handles dice-free games, two-step moves (piece, then destination) and follow-up choices such as removing a piece after a Morris mill.
- Lighting now uses a small pool of lights that follow the nearest candles and exhibits, so the longer hall stays fast.
- The timeline groups exhibits by wing, and the Librarium lectern moved to the end of Wing II.
- On phones, the 3D view slides up above the placard sheet.
- Ring targets are clickable across their whole face.
- `?debug` exposes the live state in the console.

## 0.1.0: Wing I

- Candlelit hall with Senet, Mehen, the Başur Höyük pieces, the Royal Game of Ur and Hounds and Jackals.
- Playable Senet and Royal Game of Ur.
