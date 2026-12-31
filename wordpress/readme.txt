=== Librarium Archives ===
Contributors: cptnope
Tags: board games, archive, 3d, history, game
Requires at least: 6.0
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 0.5.0
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A walkable 3D archive of the oldest board and card games, with tables visitors can play against an AI opponent, the Scribe.

== Description ==

Visitors walk a candlelit library hall in seven wings, read the history of each game on its placard, and sit down to play:

146 exhibits, 142 of them playable:

* Wing I, The Dawn of Play: Senet, Mehen, the Royal Game of Ur, Hazard at the first dice, and Hounds and Jackals (playable, Senet and Hounds and Jackals as modern reconstructions, Mehen as a reconstruction of our own); the Başur Höyük pieces.
* Wing II, Strategy Takes the Table: Go, Ludus latrunculorum, Duodecim scripta, Patolli, Liubo, Nine Men's Morris, Oware, Alquerque, Brandubh and Hnefatafl (playable; latrunculi, duodecim scripta, patolli and hnefatafl as modern reconstructions, Liubo as a reconstruction of our own); Petteia.
* Wing III, Kings, Cards and Courts: Tables (backgammon), Chaturanga, Shatranj, Xiangqi, Chaturaji, Rithmomachia, medieval chess on the Lewis Chessmen, Courier chess, Four Seasons chess, Piquet at the playing cards, Karnöffel and tarocchi (all playable; Karnöffel partly reconstructed; Chaturanga, Rithmomachia and medieval chess as modern reconstructions).
* Wing IV, Printed Boards and Parlour Tables: Fox and Geese, chess, Draughts, Primero, International draughts, Pachisi, the Game of the Goose, Vingt-et-un, Ombre, Cribbage, Faro, Peg Solitaire, Dominoes, Scopa, Briscola, Tablut, Pope Joan, Whist, Nain Jaune, Lotto, Patience, Cassino, Roulette, the Game of Hope, Durak, Craps, Skat, Bell and Hammer, Crown and Anchor, Old Maid, Asalto, Écarté, Snakes and Ladders, Bézique, Baccarat, Hare and Hounds, Ludo and Mahjong (playable); Court Cards and Cards Not for Playing (on display).
* Wing V, The Modern Board Game: Agon, the Mansion of Happiness, Poker, Euchre, Conquian, the Checkered Game of Life, Crokinole, Pinochle, Reversi, Halma, Hearts, Dots and Boxes, Chinese checkers, the Landlord's Game, Touring, L'Attaque, Gin Rummy, Belote, Contract Bridge, Salvo, Crazy Eights, Spades, Canasta, Kalah, Hex, Pig, Four in a Row and Shut the Box (all playable).
* Wing VI, Games of the World: Mū tōrere, Shogi, Gomoku and Renju, Sugoroku, Hanafuda (koi-koi), Karuta, Ganjifa, Ma Diao, Sic Bo, Teen Patti, Carrom, Dou Dizhu, Jungle, Zohn Ahl, Puluc, Liar's Dice, Truco, Adugo and komikan, Dablot, Sáhkku, Nard, Toguz Korgool, Makruk, Bagh-chal, Sixteen Soldiers, Sungka, Kōnane, Surakarta, Yut Nori, Janggi, Fanorona, Bao, Morabaraba, Dara, Seega and Tâb (all playable; Ganjifa as a modern reconstruction).
* Wing VII, Games of Reason: Tangram, the Icosian Game, the Fifteen Puzzle and the Tower of Hanoi to solve alone, and Noughts and Crosses, Nim, Kayles, Bulls and Cows, Sprouts and Sim, which the Scribe plays by their theories (all playable).

The hall ends at a lectern of Librarium's own games.

The Archives have their own soundtrack: quiet music for the entrance hall, music for each wing, and an orchestral main theme under the credits, from the visitor's first click; its own button opens a panel to pause, skip or pick any piece. The music files (about 76 MB) ship with the plugin and stream from it as they play.

Visitors walk with the arrow keys or WASD, or on phones and tablets with an on-screen joystick or by tapping the floor, and pinch to zoom. The Scribe plays at three levels. Friends can play each other on one screen at most tables, from two players up to eight at the biggest card tables, dice and card games included (each hand stays hidden behind a hand-off screen), and games are saved as they go. Visitor progress (exhibits visited, records at each table, saved games) is kept in the visitor's own browser only; the plugin stores nothing on the server.

== Usage ==

Shortcode:

`[librarium_archives]`

`[librarium_archives height="720px" start="tables" shop_url="https://librarium.games/"]`

* height: CSS height of the Archives box (px, vh, svh, dvh, em, rem or %). Default 80vh.
* start: the exhibit to open on, by its id: for example senet, go, tables, newqueen (chess), mahjong, hex or bao. Every id is listed in docs/wordpress.md in the repository. Default: the entrance.
* shop_url: where the "Visit Librarium Games" button at the end of the hall points.

Elementor: add the "Librarium Archives" widget. In the editor it shows a placeholder; the 3D hall runs on the live page.

Only one copy of the Archives can appear on a page. Assets load only on pages that show it.

== Third-party code ==

* three.js r128 (MIT License, https://threejs.org), bundled in assets/vendor.
* Fonts Almendra SC, Amethysta and Montserrat (SIL Open Font License 1.1), bundled in assets/vendor/fonts with their licences.

== External services ==

None by default. The released plugin bundles three.js and its fonts, sends nothing anywhere, and stores nothing on the server. The only link out is the "Visit Librarium Games" button at the end of the hall, which goes to the shop_url you set, and only when a visitor clicks it.

Online play is off unless you set the shortcode's online attribute (or the widget's Online play server) to the address of a Librarium Online server you run on Cloudflare. Then, and only when a visitor chooses to play a friend online, the visitor's browser connects to that server and sends it the table, the room code, their moves and any chat messages they write to the others in the room (plain text, seen only by the people in that room, and kept with the room). Nothing about the visitor is sent, and the server keeps a room for a day after it was last used. See docs/online.md in the source repository.

(A development build made without the bundled files falls back to three.js from cdnjs.cloudflare.com and the fonts from fonts.googleapis.com.)

== Changelog ==

= 0.100.1 =
* Much easier on a phone's battery: the hall is drawn at full speed only while something moves, slowly while you look, and hardly at all when it is left alone, covered by a panel, or scrolled out of sight on the page.

= 0.100.0 =
* Twenty-one new pieces of music, for the entrance hall and Wings I to IV, each with a name of its own in the soundtrack panel. One belongs to the Merchanary, the print-and-play stall in the lobby, and plays while you stand there. Every place now carries on from the last piece heard there, so a returning visitor hears something new.
* Agon: the Scribe no longer stops the game when a side has to pass.
* The plugin is larger, about 80 MB, because the music ships with it. If your host limits uploads to less, ask it to raise the limit or copy the plugin's folder over by SFTP.

= 0.99.1 =
* Karuta can be played online by two people, each touch timed on the player's own device (the game server needs this version too).

= 0.99.0 =
* Karuta, the Japanese race for the hundred poems, in Wing VI (start value karuta): touch the card with a poem's closing words before the Scribe does. Every poem is given in Japanese, as it is read, and in English. With 200 cards to print.
* Agon: a side shut in with no move passes; the game used to stop there.

= 0.98.0 =
* Three new tables: Hare and Hounds, the French Military Game, in Wing IV; Dablot prejjesne and Sáhkku, from the Sámi, in Wing VI, with print and play, and online (start values hares, dablot, sahkku).
* Komikan, the Mapuche hunt of a puma and twelve dogs, at the Adugo table.

= 0.97.1 =
* Wing VII has music of its own, and Wing VI's second piece no longer stops at a minute.

= 0.97.0 =
* Games of touch: Crokinole and Carrom, flicked with the mouse, a finger, sliders or the keyboard, with print and play, and online.

= 0.96.0 =
* The Game of Hope (Nuremberg, c. 1799), the race whose cards became the Lenormand pack, with print and play, and online.

= 0.95.0 =
* Boards and pencils: Asalto, Agon, Four in a Row, Sugoroku and Bulls and Cows, with print and play, and online; and Renju at the Gomoku table.

= 0.94.0 =
* Four more card games: Belote, Canasta, Teen Patti and Dou Dizhu, with print and play, and online.

= 0.93.0 =
* Four card games: Old Maid, Crazy Eights, Briscola and Truco, with print and play, and online.

= 0.92.0 =
* Five dice and betting games: Craps, Crown and Anchor, Baccarat, Pig and Sic Bo, with print and play, and online.
= 0.91.0 =
* Four games everybody knows: Lotto, Roulette, Shut the Box, and Noughts and Crosses, with print and play, and online.
= 0.90.0 =
* The sowing games show how many a pit holds; Toguz Korgool is easier at Gentle and Fair; Hazard's dice roll; Hounds and Jackals is easier to read.
= 0.89.0 =
* Sprouts completes Wing VII, with print and play, and online.
= 0.88.0 =
* Tangram and the Icosian Game join Wing VII, with print and play.
= 0.87.0 =
* Wing VII, Games of Reason, beyond Wing VI's arch: the Fifteen Puzzle, the Tower of Hanoi, Nim, Kayles and Sim, all playable, with print and play; Nim, Kayles and Sim online.
= 0.86.0 =
* Hall L, the lobby: its own tab and arch, and four desks: the Augur's Desk (online play), the Auracle (music), the Merchanary (print and play) and the Cardinal (the passport).
= 0.85.0 =
* Touring for three, four (two pairs) and six (three pairs), with friends at one screen or online.
= 0.84.0 =
* A Pieces chart at the chess and tafl tables: each piece beside a small board marked with how it moves.
= 0.83.0 =
* Xiangqi, Janggi and Jungle: every piece now reads upright to whoever is looking, online from either seat.
= 0.82.0 =
* The placards keep only their Play button; print and play moves to a vault at the Games Desk, each PDF unlocked by beating the Scribe at its table.
* WASD walks and the arrow keys look, with settings for southpaws, inverted looking and the joystick side. New credits.
= 0.81.0 =
* Fixes and improvements from Librarium Games' review: Bell and Hammer's cards move to their owners and its dice sit in two rows, Puluc ends when a side's last pieces are all prisoners, a ranking chart for Tien Gow, wider staves at Zohn Ahl, and a Pace setting that holds each message until Next.

= 0.80.0 =
* Three new playable exhibits: Generala, the dice game of Latin America, for two to four; Tien Gow, the trick-taking game of Chinese dominoes; and Kriegspiel, chess in the dark with an umpire, where each side sees only its own pieces.

= 0.79.0 =
* Three new playable exhibits: Sixteen Soldiers (sholo guti) of Sri Lanka, India and Bangladesh; Sungka, the Philippine mancala; and Durak, the Russian card game for two to six where only the fool loses.

= 0.78.1 =
* Adugo's jaguar hunts better (forks, loose dogs, room to roam), and Gentle dogs leave gaps now and then.

= 0.78.0 =
* Three new playable exhibits in Wing VI: Dara, the West African game of threes, on a tray of sand with nuts and sticks; Adugo, the Bororo jaguar game of Brazil, played as the jaguar or the dogs; and Toguz Korgool, the Kyrgyz mancala of nine holes and the tuzdyk. Against the Scribe, with a friend at one screen, online, and as print and play.

= 0.77.0 =
* Liubo is playable, as a reconstruction of our own and labelled so: six pieces a side race a ring of the board's marks, pieces that come round become owls, and owls kill and catch fish. Two new playable exhibits: Peg Solitaire (by 1697), the court puzzle for one on the English board or the French, and Liar's Dice (Dudo), three to six players bluffing on dice hidden under cups. Against the Scribe, with friends, online (Liubo and Liar's Dice), and as print and play.

= 0.76.1 =
* Fixed: leaving a table while the camera was still gliding to it could leave the next table stuck, with no move offered.

= 0.76.0 =
* Mehen is playable, as a reconstruction of our own and labelled so: marbles race the serpent's coils from tail to head, and each side's lion hunts the other's marbles. Two new playable exhibits: Vingt-et-un (by 1611), a banker against the punters with chips, and Surakarta, the Javanese game of loops. Against the Scribe, with friends, online, and as print and play.

= 0.75.0 =
* Three new playable exhibits: draw Poker for three to six (by 1850), Salvo, the paper naval game behind Battleship (1931), and Puluc, the Maya running fight (recorded in 1906). Against the Scribe, with friends, online, and as print and play; each table's house rules can be changed under Options.

= 0.74.0 =
* Throws are shown beside the message again instead of tumbling across the table; Hazard's dice, Zohn Ahl's staves and Bell and Hammer's dice turn in place to show the throw.

= 0.73.0 =
* Scoring charts at 21 more tables: what each throw of the sticks, cowries, beans, staves or dice counts at Senet, Ur, Yut Nori, Pachisi, Hazard and the other throwing games, pictured as the throw lies; and what scores at the trick games and Touring.

= 0.72.0 =
* Every throw is thrown on the table: dice, sticks, staves, cowries, beans, Ur's pyramids and a teetotum tumble onto the cloth beside the board and land showing the throw.

= 0.71.0 =
* Touring (1906), the motoring card game Mille Bornes is believed to come from, is a new playable exhibit in Wing V: against the Scribe, with a friend online, and as print and play.

= 0.70.0 =
* A Labels switch at Shogi, Xiangqi, Janggi, Ma Diao, Tarocchi and Hanafuda redraws the pieces and cards in English (歩 becomes PAWN) or in their original script and language; Hanafuda's captions can read in Japanese.

= 0.69.0 =
* A Components button in the rules of twenty-one tables shows every kind of piece, card or tile, pictured, with its English name, its name in its own language, how many there are and what it does.

= 0.68.0 =
* Hanafuda repainted after the traditional designs, with an English caption on each card.

= 0.67.0 =
* A Scoring chart at eighteen card and tile tables: every way to score, with the cards themselves.

= 0.66.1 =
* The table lamp follows the player, so pieces read from the far seat online; "Review turns played" at the end of a game; Hanafuda dated by 1816.

= 0.66.0 =
* Five new exhibits, all playable: Nain Jaune, Bell and Hammer, L'Attaque, Zohn Ahl, and Ganjifa's round cards brought to the table. Each plays against the Scribe, with friends at one screen, and online.

= 0.65.1 =
* Cassino: the Scribe no longer stalls at a table of three or four when it owns a build it can't take; it trails instead.

= 0.65.0 =
* Chat in online games: everyone in a room can write to the others, at the Games Desk and at the table.

= 0.64.0 =
* Pachisi and Yut Nori for four, in two teams, here and online.

= 0.63.1 =
* Online Gin Rummy: a player who passed on the upcard is no longer told the card the other player drew.

= 0.63.0 =
* Faro for up to six punters against the bank, here and online.

= 0.62.0 =
* Primero for two to six, here and online.

= 0.61.0 =
* Pinochle for three and four (auction pinochle, four in partnerships), here and online.

= 0.60.0 =
* Hearts for three to six and Pope Joan for three to eight, here and online.

= 0.59.0 =
* Cassino and Cribbage for two to four (four in partnerships), here and online.

= 0.58.0 =
* Dominoes for two to four, and Scopa for two to four (four as scopone, in partnerships), here and online.

= 0.57.0 =
* Pass the device at every card table and at Mahjong: a hand-off screen keeps each hand hidden until its player holds the device.

= 0.56.0 =
* Chinese checkers for two to six (now online), Halma for four, Dots and Boxes for four; pass the device at Fox and Geese, Chaturaji and Four Seasons chess.

= 0.55.0 =
* The eight race and dice tables seat three or four online too, with the Scribe in any empty seat; the Landlord's Game is online.

= 0.54.0 =
* Choose how many play at eight race and dice tables (two to four), with the Scribe or a friend at the same screen in each seat.

= 0.53.0 =
* Print and play: every playable table has a PDF to print at home, on US Letter or A4, linked from its placard.

= 0.52.0 =
* Mahjong online, with two, three or four people and the Scribe in any seat left over.

= 0.51.0 =
* Chaturaji and Four Seasons Chess online, with two, three or four people and the Scribe moving any army left over.

= 0.50.0 =
* Karnöffel, Ma Diao, Pope Joan, Skat and Ombre online, with two or more people and the Scribe in any seat left over: every card table for three or four.

= 0.49.0 =
* Tables for four online: Bridge, Spades, Hearts, Whist and Euchre with two, three or four people, and the Scribe in any seat left over.

= 0.48.1 =
* Online card tables: the second player's own hand is in front of them, and both players read the scores at the end of a hand, once.

= 0.48.0 =
* Cribbage, Primero, Bézique and Pinochle online: every two-player card table can now be played with a friend. The page says so when the online server is older than the site.

= 0.47.0 =
* Seven more tables online: Fox and Geese, Cassino, Conquian, Piquet, Koi-koi, Tarocchi and Dominoes.

= 0.46.0 =
* Looking around turns the way you drag, with a setting to switch back; the French number cards show their pips; larger card indices and a closer view at the card tables; Scopa online.

= 0.45.0 =
* The Games Desk at the entrance: rooms where two players choose games together, and games saved to a file to carry on later (online games sealed by the server).

= 0.44.0 =
* New music for the entrance hall, softer, with a hushed choir; the bold opening theme now plays under a credits roll at the end of the hall.

= 0.43.0 =
* Online card tables: Gin Rummy and Écarté, with each player's hand kept on their own device.

= 0.42.0 =
* Online play: two people on two devices at fifty tables, with the game refereed by your own free Cloudflare server (off until you set its address).

= 0.41.0 =
* The soundtrack panel: pause, skip, seek or pick any piece of the music.

= 0.40.0 =
* The soundtrack: music for the entrance hall and each wing, and the main theme under the credits, with a button of its own.

= 0.39.0 =
* The card room, part six: Écarté, Gin Rummy, Contract Bridge and Spades.

= 0.38.0 =
* The card room, part five: Primero, the ancestor of poker; Faro, against the bank; Pope Joan on its board of eight compartments; and Ma Diao, the Ming money-card game behind mahjong.

= 0.37.0 =
* The hall draws faster: static meshes are merged, far exhibits are hidden, and the resolution adapts to the frame rate.

= 0.36.0 =
* The card room, part four: Skat, Pinochle and Hearts.

= 0.35.0 =
* The card room, part three: Karnöffel (1426, partly reconstructed), Ombre at a three-cornered table, Cassino, and Conquian, the first rummy.
* A page for every exhibit in the repository docs, with turn diagrams.

= 0.34.0 =
* The card room, part two: Euchre with the Joker as Best Bower, Patience (Klondike, played alone), and a Ganjifa display.
* Faster drawing: the bookshelves are culled wing by wing, so a table draws about a seventh of the triangles it did.

= 0.33.0 =
* Works at every screen size: panels can always be closed, a compact play screen with an Options sheet on phones, and nothing runs under the bottom bar.

= 0.32.0 =
* The card room: Scopa and Bézique tables, a Pack switch (French, German, Swiss, Latin suits) at every card table, and two new displays, Court Cards and Cards Not for Playing.

= 0.31.0 =
* Hints can be turned off (the Hints button or the M key) for a bare board; the ring under the pointer still shows.

= 0.30.0 =
* The Scribe thinks in a background worker, so the hall keeps moving while it plays.
* Faster start: exhibits near you are built first.

= 0.29.0 =
* Hints say why their move is good; a list of moves, a replay after each game, and a guide for first games at Rithmomachia, Bao and Mahjong.

= 0.28.0 =
* Undo and saved games at every two-player table without dice, and saved games at Mahjong.
* Pass-and-play at fifteen dice tables.
* A sharper Scribe at Latrunculi and Hanafuda.

= 0.27.0 =
* A guided tour that reads the placards aloud, and a passport of stamps for visits and wins.
* International draughts and Hnefatafl (a labelled modern reconstruction, on the Copenhagen rules) are playable.

= 0.26.0 =
* Hint and Undo buttons at the tables.
* Nard, Duodecim scripta (a labelled modern reconstruction) and Hanafuda (koi-koi) are playable.

= 0.25.0 =
* Pass-and-play against a friend at two-player tables, saved games for long games, and keyboard play at every table.

= 0.24.0 =
* Courier chess is a new playable exhibit.
* The Lewis Chessmen (medieval chess, a labelled modern reconstruction), the first dice (Hazard) and the playing cards (Piquet) are now playable.

= 0.23.0 =
* Jungle (dou shou qi) and Whist are playable, Whist with a Scribe as your partner.
* Chaturanga and Rithmomachia are playable as modern reconstructions, and their placards say so and name whose.

= 0.22.1 =
* Hex: you always move first; the swap rule is optional and off by default.

= 0.22.0 =
* The Mansion of Happiness (1843) and the Checkered Game of Life (1860) are playable, with every square read from scans of original boards.

= 0.21.0 =
* Hounds and Jackals, Ludus latrunculorum and Patolli are now playable as modern reconstructions, and their placards say so and name whose.

= 0.20.0 =
* New playable exhibits: Seega and Tâb from Egypt, Bagh-chal from Nepal, and Four Seasons chess from Alfonso X's Book of Games (start values seega, tab, baghchal, fourseasons).

= 0.19.0 =
* Chaturaji, chess for four with dice as al-Biruni described it about 1030: you against three Scribes.

= 0.18.1 =
* Documentation rewritten; the Elementor exhibit list is now grouped by wing.

= 0.18.0 =
* New playable exhibits: Ludo, Janggi and Morabaraba (start values ludo, janggi, morabaraba).

= 0.17.0 =
* New playable exhibits: Cribbage, Tablut, Kalah and Makruk (start values cribbage, tablut, kalah, makruk).

= 0.16.0 =
* New playable exhibits: Dominoes, Chinese Checkers, Hex and Gomoku. Use dominoes, chinese, hex or gomoku as the start exhibit.

= 0.15.0 =
* The shortcode is now [librarium_archives] and the plugin slug librarium-archives.
* The Landlord's Game (1904) is playable, on a board read from the patent drawing.

= 0.14.1 =
* Renamed from the Museum of Play to the Librarium Archives.

= 0.14.0 =
* Mahjong (with three Scribe players) and Bao are now playable.

= 0.13.0 =
* Chess, Shogi, Yut Nori and Pachisi are now playable.

= 0.12.0 =
* Wing VI, Games of the World: Mū tōrere, Kōnane and Fanorona to play; Shogi, Yut Nori and Bao on display.

= 0.11.0 =
* New navigation: wing tabs, previous and next, and a searchable index of every exhibit.

= 0.10.0 =
* Sound (synthesized, with a mute button), a playable tarocchi card game, and Dots and Boxes on a 5 × 5 grid.

= 0.9.0 =
* Playable Halma, 9 × 9 Go, Alquerque, Xiangqi and Snakes and Ladders, plus the first dice, Petteia, Liubo and Patolli on display.

= 0.8.0 =
* Wing V: Reversi and Dots and Boxes, plus the Mansion of Happiness, the Checkered Game of Life, Halma and the Landlord's Game. The closing lectern links to Librarium's games.

= 0.7.0 =
* Wing IV: Fox and Geese, Draughts and the Game of the Goose, plus the new chess queen, Pachisi and Mahjong.

= 0.6.0 =
* Touch controls: walking joystick, tap the floor to walk, pinch to zoom and pan at the tables.

= 0.5.0 =
* First WordPress release: shortcode, Elementor widget, embedded and full-screen modes.
