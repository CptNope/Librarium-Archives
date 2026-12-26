# Librarium Archives

A walkable 3D archive of the oldest board and card games, built for [Librarium Games](https://librarium.games). Visitors stroll a candlelit library hall, read the history of each game on its placard, and sit down to play the ones whose rules are known against an AI opponent, the Scribe, or online with up to three friends on their own devices. Every playable table can also be printed and played at home: each placard links a PDF of the rules, the board and the pieces or cards.

| 146 exhibits | 142 playable tables | 7 wings | 3 Scribe levels | 565 tests |
| :---: | :---: | :---: | :---: | :---: |
| from Senet (c. 3100 BCE) to Sim (1969) | every one with its own board and pieces | walked in date order | Gentle · Fair · Sharp | plus simulated games and AI timing |

**Live:** [cptnope.github.io/Librarium-Archives](https://cptnope.github.io/Librarium-Archives/) · **Embedded:** the `[librarium_archives]` shortcode or the Elementor widget ([WordPress plugin](docs/wordpress.md))

The Archives were first called the Librarium Museum of Play, and the repository was `Librarium-Museum`. GitHub redirects the old repository address, but not the old Pages address.

## The hall

```mermaid
flowchart LR
    E([Entrance]) --> W1
    W1["<b>Wing I</b><br/>The Dawn of Play<br/>c. 3100–2000 BCE<br/>▶ 5 of 6"] --> W2
    W2["<b>Wing II</b><br/>Strategy Takes the Table<br/>c. 500 BCE – 1000 CE<br/>▶ 10 of 11"] --> W3
    W3["<b>Wing III</b><br/>Kings, Cards and Courts<br/>c. 480–1450 CE<br/>▶ 12 of 12"] --> W4
    W4["<b>Wing IV</b><br/>Printed Boards and<br/>Parlour Tables<br/>c. 1300–1900 CE<br/>▶ 38 of 40"] --> W5
    W5["<b>Wing V</b><br/>The Modern Board Game<br/>c. 1840 CE – today<br/>▶ 29 of 29"] --> W6
    W6["<b>Wing VI</b><br/>Games of the World<br/>▶ 38 of 38"] --> W7
    W7["<b>Wing VII</b><br/>Games of Reason<br/>c. 1813–1969 CE<br/>▶ 10 of 10"] --> L([Librarium lectern])
```

▶ playable tables of exhibits in the wing.

| Wing | Playable tables |
| --- | --- |
| I | [Senet](docs/games/senet.md) · [Mehen](docs/games/mehen.md) · [Royal Game of Ur](docs/games/ur.md) · [Hazard (at the first dice)](docs/games/dice.md) · [Hounds and Jackals](docs/games/hounds.md) |
| II | [Liubo](docs/games/liubo.md) · [Weiqi (Go)](docs/games/go.md) · [Ludus latrunculorum](docs/games/latrunculi.md) · [Duodecim scripta](docs/games/xii.md) · [Patolli](docs/games/patolli.md) · [Nine Men's Morris](docs/games/morris.md) · [Oware](docs/games/oware.md) · [Alquerque](docs/games/alquerque.md) · [Brandubh](docs/games/brandubh.md) · [Hnefatafl](docs/games/hnefatafl.md) |
| III | [Tables (backgammon)](docs/games/tables.md) · [Chaturanga](docs/games/chaturanga.md) · [Shatranj](docs/games/shatranj.md) · [Xiangqi](docs/games/xiangqi.md) · [Chaturaji](docs/games/chaturaji.md) · [Rithmomachia](docs/games/rithmo.md) · [Medieval chess (on the Lewis chessmen)](docs/games/lewis.md) · [Courier chess](docs/games/courier.md) · [Four Seasons chess](docs/games/fourseasons.md) · [Piquet (at the playing cards)](docs/games/cards.md) · [Karnöffel](docs/games/karnoffel.md) · [Tarocchi](docs/games/tarot.md) |
| IV | [Fox and Geese](docs/games/foxgeese.md) · [Chess](docs/games/newqueen.md) · [Draughts](docs/games/draughts.md) · [Primero](docs/games/primero.md) · [International draughts](docs/games/idraughts.md) · [Pachisi](docs/games/pachisi.md) · [Game of the Goose](docs/games/goose.md) · [Vingt-et-un](docs/games/vingtun.md) · [Ombre](docs/games/ombre.md) · [Cribbage](docs/games/cribbage.md) · [Faro](docs/games/faro.md) · [Peg Solitaire](docs/games/pegs.md) · [Dominoes](docs/games/dominoes.md) · [Scopa](docs/games/scopa.md) · [Briscola](docs/games/briscola.md) · [Tablut](docs/games/tablut.md) · [Pope Joan](docs/games/popejoan.md) · [Whist](docs/games/whist.md) · [Nain Jaune](docs/games/nainjaune.md) · [Lotto](docs/games/lotto.md) · [Patience](docs/games/patience.md) · [Cassino](docs/games/cassino.md) · [Roulette](docs/games/roulette.md) · [The Game of Hope](docs/games/hope.md) · [Durak](docs/games/durak.md) · [Craps](docs/games/craps.md) · [Skat](docs/games/skat.md) · [Bell and Hammer](docs/games/bellhammer.md) · [Crown and Anchor](docs/games/crown.md) · [Old Maid](docs/games/oldmaid.md) · [Asalto](docs/games/asalto.md) · [Écarté](docs/games/ecarte.md) · [Snakes and Ladders](docs/games/snakes.md) · [Bézique](docs/games/bezique.md) · [Baccarat](docs/games/baccarat.md) · [Hare and Hounds](docs/games/hares.md) · [Ludo](docs/games/ludo.md) · [Mahjong](docs/games/mahjong.md) |
| V | [Agon (the Queen's Guards)](docs/games/agon.md) · [The Mansion of Happiness](docs/games/mansion.md) · [Poker (Draw Poker)](docs/games/poker.md) · [Euchre](docs/games/euchre.md) · [Conquian](docs/games/conquian.md) · [The Checkered Game of Life](docs/games/lifegame.md) · [Crokinole](docs/games/crokinole.md) · [Pinochle](docs/games/pinochle.md) · [Reversi](docs/games/reversi.md) · [Halma](docs/games/halma.md) · [Hearts](docs/games/hearts.md) · [Dots and Boxes](docs/games/dotsboxes.md) · [Chinese checkers](docs/games/chinese.md) · [Kriegspiel](docs/games/kriegspiel.md) · [The Landlord's Game](docs/games/landlord.md) · [Touring](docs/games/touring.md) · [L'Attaque](docs/games/lattaque.md) · [Gin Rummy](docs/games/gin.md) · [Belote](docs/games/belote.md) · [Contract Bridge](docs/games/bridge.md) · [Salvo](docs/games/salvo.md) · [Crazy Eights](docs/games/eights.md) · [Spades](docs/games/spades.md) · [Canasta](docs/games/canasta.md) · [Kalah](docs/games/kalah.md) · [Hex](docs/games/hex.md) · [Pig](docs/games/pig.md) · [Four in a Row](docs/games/fourrow.md) · [Shut the Box](docs/games/shutbox.md) |
| VI | [Mū tōrere](docs/games/mutorere.md) · [Shogi](docs/games/shogi.md) · [Gomoku](docs/games/gomoku.md) · [Sugoroku (the Tōkaidō)](docs/games/sugoroku.md) · [Hanafuda (koi-koi)](docs/games/koikoi.md) · [Karuta](docs/games/karuta.md) · [Ganjifa](docs/games/ganjifa.md) · [Ma Diao](docs/games/madiao.md) · [Tien Gow](docs/games/tiengow.md) · [Sic Bo](docs/games/sicbo.md) · [Teen Patti](docs/games/teenpatti.md) · [Carrom](docs/games/carrom.md) · [Dou Dizhu](docs/games/doudizhu.md) · [Makruk](docs/games/makruk.md) · [Bagh-chal](docs/games/baghchal.md) · [Sixteen Soldiers (Sholo Guti)](docs/games/sholo.md) · [Jungle](docs/games/jungle.md) · [Zohn Ahl](docs/games/zohnahl.md) · [Puluc (Bul)](docs/games/puluc.md) · [Liar's Dice (Dudo)](docs/games/dudo.md) · [Truco](docs/games/truco.md) · [Generala](docs/games/generala.md) · [Adugo (Jaguar and Dogs)](docs/games/adugo.md) · [Sungka](docs/games/sungka.md) · [Kōnane](docs/games/konane.md) · [Surakarta](docs/games/surakarta.md) · [Yut Nori](docs/games/yut.md) · [Janggi](docs/games/janggi.md) · [Fanorona](docs/games/fanorona.md) · [Bao](docs/games/bao.md) · [Morabaraba](docs/games/morabaraba.md) · [Dara](docs/games/dara.md) · [Seega](docs/games/seega.md) · [Tâb](docs/games/tab.md) · [Nard](docs/games/nard.md) · [Toguz Korgool](docs/games/toguz.md) · [Dablot Prejjesne](docs/games/dablot.md) · [Sáhkku](docs/games/sahkku.md) |
| VII | [Tangram](docs/games/tangram.md) · [The Icosian Game](docs/games/icosian.md) · [Noughts and Crosses](docs/games/noughts.md) · [The Fifteen Puzzle](docs/games/fifteen.md) · [The Tower of Hanoi](docs/games/hanoi.md) · [Nim](docs/games/nim.md) · [Kayles](docs/games/kayles.md) · [Bulls and Cows](docs/games/bulls.md) · [Sprouts](docs/games/sprouts.md) · [Sim](docs/games/sim.md) |

Every exhibit has **[a page of its own](docs/games/README.md)**: the placard's history, a diagram of a turn, the rules as the table plays them, what the table offers and how the Scribe plays it. Dates, rule status and the reasoning behind each table's rule choices are in **[the exhibits guide](docs/exhibits.md)**.

## How it fits together

```mermaid
flowchart LR
    rules["js/rules.js<br/>81 rule engines<br/>and the Scribes"] --> hall["js/archives.js<br/>3D hall, tables,<br/>navigation, sound"]
    three["three.js r128"] --> hall
    css["css/archives.css"] --> hall
    hall --> site["GitHub Pages"]
    hall --> plugin["WordPress plugin<br/>shortcode and Elementor widget"]
    hall --> artifact["Single-file artifact"]
    rules --> tests["node --test<br/>rules, simulations, timing"]
```

No bundler, no framework: a static page on three.js, with every sound effect synthesised in the browser and an original soundtrack streamed from `music/`.

## Documentation

| Guide | What's in it |
| --- | --- |
| [Visiting the Archives](docs/visiting.md) | Controls on touch and keyboard, getting around, the guided tour and passport, playing at a table (keyboard play included), playing a friend, saved games, options, sound |
| [Game by game](docs/games/README.md) | A page for each of the 126 exhibits: history, a turn diagram, the rules as played, table features, the Scribe's play and strength, the source files |
| [The exhibits](docs/exhibits.md) | All 126 exhibits by wing, with timelines, rule status and the rule choices at each table |
| [Online play](docs/online.md) | Playing friends on their own devices at 85 tables, two to eight people with the Scribe in any empty seat: the Augur's Desk, rooms and suggestions, saved games, how the server referees, setting it up on Cloudflare's free plan |
| [The soundtrack](docs/soundtrack.md) | The entrance hall's music, each wing's, and the main theme under the credits: what plays where, the credits roll, the tracks, the files |
| [The Scribe](docs/scribe.md) | How the AI plays each game, its three levels, and measured strength |
| [Architecture](docs/architecture.md) | Files, modules, the turn loop, table phases, conventions, stored progress |
| [Rule engines and presenters](docs/engines.md) | The contract every game implements, a feature matrix of all 81, and how to add a game |
| [WordPress plugin](docs/wordpress.md) | Install, shortcode attributes, how it loads, security, every exhibit id |
| [Development](docs/development.md) | Scripts, debug mode, tests, CI and deployment, workflow |
| [Drawings and 3D models](docs/drawings.md) | Blueprints of the hall to open in Inkscape, and glTF models of it to open in Blender: what each sheet and file holds, and how to make them again |
| [Sources](docs/sources.md) | Historical notes and the sources behind the placards |
| [Roadmap](docs/roadmap.md) | What's next, and how the Archives grew |
| [Proposed exhibits](docs/proposed-exhibits.md) | Games suggested for the hall, researched, with the decisions still to make |
| [Changelog](CHANGELOG.md) | Every release |

## Quick start

```bash
npx serve .              # open the printed address; add ?debug for the console API
npm test                 # rule tests and simulated games (Node 18+)
npm run build:artifact   # dist/artifact.html
npm run build:docs       # docs/games/, from the code and the guides
npm run test:plugin      # builds dist/librarium-archives.zip and runs the PHP tests
```

## Credits

Built by [Jeremy Anderson Tech](https://jeremyanderson.tech) for [Librarium Games](https://librarium.games). The hall ends at a lectern featuring Librarium's own games, Phoenix Farm, Calendra, The Great Chase and Royal Threadcount, under an arch signed *Different fables for different tables*.

Placard text is written for the Archives. Where scholarship is uncertain, the placards say so. Games whose rules are lost or only partly recorded (Senet, Hounds and Jackals, Ludus latrunculorum, Patolli and others) are played as modern reconstructions, and each placard names whose; see [sources](docs/sources.md).
