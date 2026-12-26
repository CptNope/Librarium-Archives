<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Game by game

One page for each of the hall's **146 exhibits**, 142 of them playable, in the order you walk them. Each page has the placard's history, a diagram of a turn, the rules as the table plays them and where they come from, what the table offers (the Scribe, a friend, Undo, Hint, saved games), how the Scribe plays and how strong it is, and the files that make it.

The pages are written from the code and the other guides by `tools/build-docs.mjs`, so they change when the games do. For the reasoning behind the rule choices see [the exhibits guide](../exhibits.md); for the AI, [the Scribe](../scribe.md).

## The games by family

```mermaid
mindmap
  root(("Librarium Archives"))
    f0["Race games"]
      senet["Senet"]
      mehen["Mehen"]
      ur["Royal Game of Ur"]
      hounds["Hounds and Jackals"]
      liubo["Liubo"]
      xii["Duodecim Scripta (Twelve Lines)"]
      patolli["Patolli"]
      tables["Tables (Backgammon)"]
      nard["Nard (Long Nardy)"]
      pachisi["Pachisi (Chaupar)"]
      ludo["Ludo"]
      yut["Yut Nori"]
      tab["Tâb"]
      sahkku["Sáhkku"]
      zohnahl["Zohn Ahl"]
      puluc["Puluc (Bul)"]
    f1["Roll and move on a printed track"]
      goose["Game of the Goose"]
      hope["The Game of Hope"]
      sugoroku["Sugoroku (the Tōkaidō)"]
      snakes["Snakes and Ladders"]
      mansion["The Mansion of Happiness"]
      lifegame["Checkered Game of Life"]
      landlord["The Landlord's Game"]
    f2["Dice games"]
      basur["Başur Höyük Pieces (display)"]
      dice["The First Dice"]
      bellhammer["Bell and Hammer"]
      dudo["Liar's Dice (Dudo)"]
      generala["Generala"]
      shutbox["Shut the Box"]
      pig["Pig"]
    f3["The chess family"]
      chaturanga["Chaturanga"]
      shatranj["Shatranj"]
      xiangqi["Xiangqi (Chinese Chess)"]
      chaturaji["Chaturaji (Chess for Four)"]
      lewis["Lewis Chessmen"]
      courier["Courier Chess"]
      fourseasons["Four Seasons Chess"]
      newqueen["The New Queen"]
      shogi["Shogi (Japanese Chess)"]
      makruk["Makruk"]
      janggi["Janggi"]
      jungle["Jungle (Dou Shou Qi)"]
      lattaque["L'Attaque"]
      rithmo["Rithmomachia (The Philosophers' Game)"]
    f4["Hunt and tafl games"]
      brandubh["Brandubh"]
      hnefatafl["Hnefatafl"]
      tablut["Tablut"]
      foxgeese["Fox and Geese"]
      asalto["Asalto"]
      hares["Hare and Hounds"]
      baghchal["Bagh-chal (Tigers and Goats)"]
      adugo["Adugo (Jaguar and Dogs)"]
    f5["Capture games"]
      petteia["Petteia (display)"]
      latrunculi["Ludus Latrunculorum"]
      seega["Seega"]
      sholo["Sixteen Soldiers (Sholo Guti)"]
      alquerque["Alquerque"]
      draughts["Draughts"]
      idraughts["International Draughts"]
      fanorona["Fanorona"]
      konane["Kōnane"]
      surakarta["Surakarta"]
      dablot["Dablot Prejjesne"]
    f6["Alignment, connection and blocking"]
      morris["Nine Men's Morris"]
      noughts["Noughts and Crosses"]
      morabaraba["Morabaraba"]
      dara["Dara"]
      gomoku["Gomoku"]
      fourrow["Four in a Row"]
      hex["Hex"]
      agon["Agon (the Queen's Guards)"]
      mutorere["Mū tōrere"]
    f7["Territory and enclosure"]
      go["Weiqi (Go)"]
      dotsboxes["Dots and Boxes"]
      reversi["Reversi"]
    f8["Hidden positions"]
      salvo["Salvo"]
      bulls["Bulls and Cows"]
      kriegspiel["Kriegspiel (chess in the dark)"]
    f9["Running and jumping races"]
      halma["Halma"]
      chinese["Chinese Checkers"]
    f10["Mancala"]
      oware["Mancala (Oware)"]
      kalah["Kalah"]
      bao["Bao"]
      toguz["Toguz Korgool"]
      sungka["Sungka"]
    f11["Games against the luck of the draw"]
      roulette["Roulette"]
      craps["Craps"]
      crown["Crown and Anchor"]
      sicbo["Sic Bo"]
      lotto["Lotto"]
    f12["Cards"]
      cards["Playing Cards"]
      karnoffel["Karnöffel"]
      tarot["Tarot (Tarocchi)"]
      primero["Primero"]
      courtcards["Court Cards (display)"]
      vingtun["Vingt-et-un (Twenty-one)"]
      ombre["Ombre"]
      cribbage["Cribbage"]
      notforplay["Cards Not for Playing (display)"]
      faro["Faro"]
      scopa["Scopa"]
      popejoan["Pope Joan"]
      whist["Whist"]
      nainjaune["Nain Jaune"]
      patience["Patience"]
      cassino["Cassino"]
      durak["Durak"]
      skat["Skat"]
      ecarte["Écarté"]
      bezique["Bézique"]
      baccarat["Baccarat"]
      oldmaid["Old Maid"]
      eights["Crazy Eights"]
      briscola["Briscola"]
      truco["Truco"]
      belote["Belote"]
      canasta["Canasta"]
      teenpatti["Teen Patti"]
      doudizhu["Dou Dizhu"]
      poker["Poker (Draw Poker)"]
      euchre["Euchre"]
      conquian["Conquian"]
      pinochle["Pinochle"]
      hearts["Hearts"]
      touring["Touring"]
      gin["Gin Rummy"]
      bridge["Contract Bridge"]
      spades["Spades"]
      koikoi["Hanafuda (Koi-koi)"]
      ganjifa["Ganjifa"]
      madiao["Ma Diao"]
    f13["Games of touch"]
      crokinole["Crokinole"]
      carrom["Carrom"]
      karuta["Karuta (the Hundred Poems)"]
    f14["Tiles"]
      dominoes["Dominoes"]
      tiengow["Tien Gow (Chinese dominoes)"]
      mahjong["Mahjong"]
    f15["Puzzles for one"]
      pegs["Peg Solitaire"]
      tangram["Tangram"]
      icosian["The Icosian Game"]
      fifteen["Fifteen Puzzle"]
      hanoi["Tower of Hanoi"]
    f16["Games of pure reason"]
      nim["Nim"]
      kayles["Kayles"]
      sprouts["Sprouts"]
      sim["Sim"]
```

### Race games

Dice or sticks decide how far; the first home wins, or the first round the circle often enough.

[Senet](senet.md) · [Mehen](mehen.md) · [The Royal Game of Ur](ur.md) · [Hounds and Jackals](hounds.md) · [Liubo](liubo.md) · [Ludus Duodecim Scriptorum](xii.md) · [Patolli](patolli.md) · [Tables](tables.md) · [Nard](nard.md) · [Pachisi (Chaupar)](pachisi.md) · [Ludo](ludo.md) · [Yut Nori](yut.md) · [Tâb](tab.md) · [Sáhkku](sahkku.md) · [Zohn Ahl](zohnahl.md) · [Puluc](puluc.md)

### Roll and move on a printed track

One counter each on a printed course, with squares that help or hinder.

[The Game of the Goose](goose.md) · [The Game of Hope](hope.md) · [Sugoroku](sugoroku.md) · [Snakes and Ladders](snakes.md) · [The Mansion of Happiness](mansion.md) · [The Checkered Game of Life](lifegame.md) · [The Landlord's Game](landlord.md)

### Dice games

The dice themselves, betting and bluffing on them, and filling a card with them.

[The Başur Höyük Pieces](basur.md) (display) · [The First Dice](dice.md) · [Bell and Hammer](bellhammer.md) · [Liar's Dice](dudo.md) · [Generala](generala.md) · [Shut the Box](shutbox.md) · [Pig](pig.md)

### The chess family

Armies with a king (or general) to trap, and their cousins: a den to reach, a flag to take.

[Chaturanga](chaturanga.md) · [Shatranj](shatranj.md) · [Xiangqi](xiangqi.md) · [Chaturaji](chaturaji.md) · [The Lewis Chessmen](lewis.md) · [Courier Chess](courier.md) · [Four Seasons Chess](fourseasons.md) · [The New Queen](newqueen.md) · [Shogi](shogi.md) · [Makruk](makruk.md) · [Janggi](janggi.md) · [Jungle](jungle.md) · [L'Attaque](lattaque.md) · [Rithmomachia](rithmo.md)

### Hunt and tafl games

Unequal sides: a king escaping a larger army, or hunters against a flock.

[Brandubh](brandubh.md) · [Hnefatafl](hnefatafl.md) · [Tablut](tablut.md) · [Fox and Geese](foxgeese.md) · [Asalto](asalto.md) · [Hare and Hounds](hares.md) · [Bagh-chal](baghchal.md) · [Adugo](adugo.md)

### Capture games

Equal armies that take by jumping or by trapping between two.

[Petteia](petteia.md) (display) · [Ludus Latrunculorum](latrunculi.md) · [Seega](seega.md) · [Sixteen Soldiers](sholo.md) · [Alquerque](alquerque.md) · [Draughts](draughts.md) · [International Draughts](idraughts.md) · [Fanorona](fanorona.md) · [Kōnane](konane.md) · [Surakarta](surakarta.md) · [Dablot Prejjesne](dablot.md)

### Alignment, connection and blocking

Make a line, join two edges, or leave the other side with no move.

[Nine Men's Morris](morris.md) · [Noughts and Crosses](noughts.md) · [Morabaraba](morabaraba.md) · [Dara](dara.md) · [Gomoku](gomoku.md) · [Four in a Row](fourrow.md) · [Hex](hex.md) · [Agon](agon.md) · [Mū tōrere](mutorere.md)

### Territory and enclosure

Surround, close in or flip to own the most of the board.

[Weiqi (Go)](go.md) · [Dots and Boxes](dotsboxes.md) · [Reversi](reversi.md)

### Hidden positions

Each side keeps something secret and finds out the other's by firing at it, or by trying moves against an umpire.

[Salvo](salvo.md) · [Bulls and Cows](bulls.md) · [Kriegspiel](kriegspiel.md)

### Running and jumping races

Move a whole army across the board by steps and chains of hops.

[Halma](halma.md) · [Chinese Checkers](chinese.md)

### Mancala

Sow seeds round a row of pits and capture by count.

[Mancala (Oware)](oware.md) · [Kalah](kalah.md) · [Bao](bao.md) · [Toguz Korgool](toguz.md) · [Sungka](sungka.md)

### Games against the luck of the draw

A wheel, three dice or a bag of numbers decides; the players only stake or listen.

[Roulette](roulette.md) · [Craps](craps.md) · [Crown and Anchor](crown.md) · [Sic Bo](sicbo.md) · [Lotto](lotto.md)

### Cards

Tricks, bidding, melds, rummy, fishing, combinations and patience, and cards made for other uses.

[Playing Cards](cards.md) · [Karnöffel](karnoffel.md) · [Tarot (Tarocchi)](tarot.md) · [Primero](primero.md) · [Court Cards](courtcards.md) (display) · [Vingt-et-un](vingtun.md) · [Ombre](ombre.md) · [Cribbage](cribbage.md) · [Cards Not for Playing](notforplay.md) (display) · [Faro](faro.md) · [Scopa](scopa.md) · [Pope Joan](popejoan.md) · [Whist](whist.md) · [Nain Jaune](nainjaune.md) · [Patience](patience.md) · [Cassino](cassino.md) · [Durak](durak.md) · [Skat](skat.md) · [Écarté](ecarte.md) · [Bézique](bezique.md) · [Baccarat](baccarat.md) · [Old Maid](oldmaid.md) · [Crazy Eights](eights.md) · [Briscola](briscola.md) · [Truco](truco.md) · [Belote](belote.md) · [Canasta](canasta.md) · [Teen Patti](teenpatti.md) · [Dou Dizhu](doudizhu.md) · [Poker](poker.md) · [Euchre](euchre.md) · [Conquian](conquian.md) · [Pinochle](pinochle.md) · [Hearts](hearts.md) · [Touring](touring.md) · [Gin Rummy](gin.md) · [Contract Bridge](bridge.md) · [Spades](spades.md) · [Hanafuda](koikoi.md) · [Ganjifa](ganjifa.md) · [Ma Diao](madiao.md)

### Games of touch

Discs flicked with a finger, at a target or into a pocket, and cards to be touched first.

[Crokinole](crokinole.md) · [Carrom](carrom.md) · [Karuta](karuta.md)

### Tiles

Dominoes, Chinese dominoes and mahjong.

[Dominoes](dominoes.md) · [Tien Gow](tiengow.md) · [Mahjong](mahjong.md)

### Puzzles for one

A board to clear alone, by jumping, or a tray or tower to put in order.

[Peg Solitaire](pegs.md) · [Tangram](tangram.md) · [The Icosian Game](icosian.md) · [The Fifteen Puzzle](fifteen.md) · [The Tower of Hanoi](hanoi.md)

### Games of pure reason

No dice and nothing hidden: take away, knock down or draw, with a theory that says who wins.

[Nim](nim.md) · [Kayles](kayles.md) · [Sprouts](sprouts.md) · [Sim](sim.md)

## How sure we are of the rules

```mermaid
pie showData
    title Rules status of the 146 exhibits
    "Still played" : 65
    "Rules survive in print" : 26
    "Rules reconstructed" : 7
    "Rules survive in writing" : 7
    "Modern reconstruction" : 7
    "Still played today" : 4
    "Rules survive in tradition" : 4
    "Rules partly reconstructed" : 3
    "Partly reconstructed" : 2
    "Rules survive in the patent" : 2
    "Still sold" : 2
    "Game unknown" : 1
    "Still rolled today" : 1
    "Rules mostly lost" : 1
    "Rules survive in modern backgammon" : 1
    "Rules in print, 1616" : 1
    "Earliest games lost" : 1
    "Still played as a card game" : 1
    "Still played, and the ancestor of Ludo" : 1
    "Packs survive" : 1
    "Examples survive" : 1
    "Still played across Italy" : 1
    "Rules partly read" : 1
    "Rules in print since 1742" : 1
    "Rules in print since 1760" : 1
    "Still played, as Chinese checkers" : 1
    "Rules recorded by Culin" : 1
    "Rules in print since 1970" : 1
```

## What the tables offer

```mermaid
xychart-beta
    title "Playable tables with each feature"
    x-axis ["Scribe", "Pass-and-play", "Online", "Undo", "Hint", "Saved", "Pack"]
    y-axis "Tables" 0 --> 142
    bar [135, 133, 135, 58, 93, 111, 24]
```

## Wing I: The Dawn of Play

Long before anyone wrote rules down, people were already sitting across a board from each other, moving pieces and trusting their luck. This wing gathers the oldest board games we know of, from the Nile valley to the city of Ur.

```mermaid
flowchart TB
    subgraph r0[" "]
        direction LR
        in(["Entrance"]) --> senet["Senet<br/>c. 3100 BCE"] --> mehen["Mehen<br/>c. 3100–2300 BCE"] --> basur[/"Başur Höyük Pieces<br/>c. 3000 BCE<br/>on display"/] --> ur["Royal Game of Ur<br/>c. 2600–2400 BCE"]
    end
    subgraph r1[" "]
        direction LR
        dice["The First Dice<br/>c. 2800–1900 BCE"] --> hounds["Hounds and Jackals<br/>c. 2000 BCE"] --> out(["On to Wing II"])
    end
    r0 --> r1
```

| Exhibit | Date | Rules | Scribe | Pass-and-play | Online | Undo | Hint | Saved |
| --- | --- | --- | :---: | :---: | :---: | :---: | :---: | :---: |
| [Senet](senet.md) | c. 3100 BCE | Rules reconstructed | ✓ | ✓ | ✓ | · | ✓ | · |
| [Mehen](mehen.md) | c. 3100–2300 BCE | Rules reconstructed | ✓ | ✓ | ✓ | · | ✓ | · |
| [The Başur Höyük Pieces](basur.md) | c. 3000 BCE | Game unknown (display) |  |  |  |  |  |  |
| [The Royal Game of Ur](ur.md) | c. 2600–2400 BCE | Rules survive in writing | ✓ | ✓ | ✓ | · | ✓ | · |
| [The First Dice](dice.md) | c. 2800–1900 BCE | Still rolled today | ✓ | ✓ | ✓ | · | · | · |
| [Hounds and Jackals](hounds.md) | c. 2000 BCE | Modern reconstruction | ✓ | ✓ | ✓ | · | ✓ | · |

## Wing II: Strategy Takes the Table

The games in the first wing were races, and the dice or sticks had the final word. Here the luck drains away. These are games of position, where you win by surrounding, trapping or outthinking the person across from you.

```mermaid
flowchart TB
    subgraph r0[" "]
        direction LR
        in(["From Wing I"]) --> petteia[/"Petteia<br/>by 443 BCE<br/>on display"/] --> liubo["Liubo<br/>by the 4th century BCE"] --> go["Weiqi (Go)<br/>by the 4th century BCE"] --> latrunculi["Ludus Latrunculorum<br/>by the 1st century BCE"]
    end
    subgraph r1[" "]
        direction LR
        xii["Duodecim Scripta (Twelve Lines)<br/>1st century BCE onward"] --> patolli["Patolli<br/>by c. 300 CE"] --> morris["Nine Men's Morris<br/>Roman era onward"] --> oware["Mancala (Oware)<br/>c. 6th–7th century CE"] --> alquerque["Alquerque<br/>by the 10th century CE"]
    end
    subgraph r2[" "]
        direction LR
        brandubh["Brandubh<br/>c. 900–1000 CE"] --> hnefatafl["Hnefatafl<br/>c. 400 – 1200 CE"] --> out(["On to Wing III"])
    end
    r0 --> r1
    r1 --> r2
```

| Exhibit | Date | Rules | Scribe | Pass-and-play | Online | Undo | Hint | Saved |
| --- | --- | --- | :---: | :---: | :---: | :---: | :---: | :---: |
| [Petteia](petteia.md) | by 443 BCE | Rules mostly lost (display) |  |  |  |  |  |  |
| [Liubo](liubo.md) | by the 4th century BCE | Rules reconstructed | ✓ | ✓ | ✓ | · | ✓ | · |
| [Weiqi (Go)](go.md) | by the 4th century BCE | Still played today | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Ludus Latrunculorum](latrunculi.md) | by the 1st century BCE | Modern reconstruction | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Ludus Duodecim Scriptorum](xii.md) | 1st century BCE onward | Modern reconstruction | ✓ | ✓ | ✓ | · | ✓ | · |
| [Patolli](patolli.md) | by c. 300 CE | Modern reconstruction | ✓ | ✓ | ✓ | · | ✓ | · |
| [Nine Men's Morris](morris.md) | Roman era onward | Rules survive in tradition | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Mancala (Oware)](oware.md) | c. 6th–7th century CE | Rules survive in tradition | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Alquerque](alquerque.md) | by the 10th century CE | Rules reconstructed | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Brandubh](brandubh.md) | c. 900–1000 CE | Rules reconstructed | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Hnefatafl](hnefatafl.md) | c. 400 – 1200 CE | Rules reconstructed | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

## Wing III: Kings, Cards and Courts

Board games became courtly pastimes. In this wing chess travels from India through Persia to the far North, the dice games of Rome and Persia settle into tables, and paper cards arrive from the East and change how Europe plays.

```mermaid
flowchart TB
    subgraph r0[" "]
        direction LR
        in(["From Wing II"]) --> tables["Tables (Backgammon)<br/>c. 480 CE onward"] --> chaturanga["Chaturanga<br/>by c. 600 CE"] --> shatranj["Shatranj<br/>c. 600–1200 CE"] --> xiangqi["Xiangqi (Chinese Chess)<br/>c. 800 CE"]
    end
    subgraph r1[" "]
        direction LR
        chaturaji["Chaturaji (Chess for Four)<br/>described c. 1030 CE"] --> rithmo["Rithmomachia (The Philosophers' Game)<br/>c. 1030 CE"] --> lewis["Lewis Chessmen<br/>c. 1150–1200 CE"] --> courier["Courier Chess<br/>by 1202 CE"] --> fourseasons["Four Seasons Chess<br/>1283 CE"]
    end
    subgraph r2[" "]
        direction LR
        cards["Playing Cards<br/>c. 900–1400 CE"] --> karnoffel["Karnöffel<br/>1426 CE"] --> tarot["Tarot (Tarocchi)<br/>c. 1440 CE"] --> out(["On to Wing IV"])
    end
    r0 --> r1
    r1 --> r2
```

| Exhibit | Date | Rules | Scribe | Pass-and-play | Online | Undo | Hint | Saved |
| --- | --- | --- | :---: | :---: | :---: | :---: | :---: | :---: |
| [Tables](tables.md) | c. 480 CE onward | Rules survive in modern backgammon | ✓ | ✓ | ✓ | · | ✓ | · |
| [Chaturanga](chaturanga.md) | by c. 600 CE | Modern reconstruction | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Shatranj](shatranj.md) | c. 600–1200 CE | Rules survive in writing | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Xiangqi](xiangqi.md) | c. 800 CE | Still played today | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Chaturaji](chaturaji.md) | described c. 1030 CE | Partly reconstructed | ✓ | ✓ | ✓ | · | · | · |
| [Rithmomachia](rithmo.md) | c. 1030 CE | Modern reconstruction | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [The Lewis Chessmen](lewis.md) | c. 1150–1200 CE | Modern reconstruction | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Courier Chess](courier.md) | by 1202 CE | Rules in print, 1616 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Four Seasons Chess](fourseasons.md) | 1283 CE | Partly reconstructed | ✓ | ✓ | ✓ | · | · | · |
| [Playing Cards](cards.md) | c. 900–1400 CE | Earliest games lost | ✓ | ✓ | ✓ | · | · | ✓ |
| [Karnöffel](karnoffel.md) | 1426 CE | Rules partly reconstructed | ✓ | ✓ | ✓ | · | · | ✓ |
| [Tarot (Tarocchi)](tarot.md) | c. 1440 CE | Still played as a card game | ✓ | ✓ | ✓ | · | · | · |

## Wing IV: Printed Boards and Parlour Tables

Printing changed how people played. Rules were set down in books, boards were sold as printed sheets, and court games became family games at the kitchen table. This wing follows chess's new queen and the rise of draughts, and games that travelled from India and China into parlours around the world.

```mermaid
flowchart TB
    subgraph r0[" "]
        direction LR
        in(["From Wing III"]) --> foxgeese["Fox and Geese<br/>by c. 1300 CE"] --> newqueen["The New Queen<br/>c. 1475 CE"] --> draughts["Draughts<br/>c. 1100s – 1500s CE"] --> primero["Primero<br/>1526 CE"]
    end
    subgraph r1[" "]
        direction LR
        idraughts["International Draughts<br/>c. 1550 – 1700 CE"] --> pachisi["Pachisi (Chaupar)<br/>16th century CE"] --> courtcards[/"Court Cards<br/>c. 1565 CE<br/>on display"/] --> goose["Game of the Goose<br/>c. 1575 CE"] --> vingtun["Vingt-et-un (Twenty-one)<br/>by 1611 CE"]
    end
    subgraph r2[" "]
        direction LR
        ombre["Ombre<br/>early 1600s CE"] --> cribbage["Cribbage<br/>1630s CE"] --> notforplay[/"Cards Not for Playing<br/>1685 – 1805 CE<br/>on display"/] --> faro["Faro<br/>1688 CE"] --> pegs["Peg Solitaire<br/>by 1697 CE"]
    end
    subgraph r3[" "]
        direction LR
        dominoes["Dominoes<br/>18th century CE"] --> scopa["Scopa<br/>18th century CE"] --> briscola["Briscola<br/>18th century CE"] --> tablut["Tablut<br/>1732 CE"] --> popejoan["Pope Joan<br/>1732 CE"]
    end
    subgraph r4[" "]
        direction LR
        whist["Whist<br/>1742 CE"] --> nainjaune["Nain Jaune<br/>1760 CE"] --> lotto["Lotto<br/>1778 CE"] --> patience["Patience<br/>1788 CE"] --> cassino["Cassino<br/>1792 CE"]
    end
    subgraph r5[" "]
        direction LR
        roulette["Roulette<br/>1796 CE"] --> hope["The Game of Hope<br/>c. 1799 CE"] --> durak["Durak<br/>traditional"] --> craps["Craps<br/>c. 1805 CE"] --> skat["Skat<br/>c. 1810 CE"]
    end
    subgraph r6[" "]
        direction LR
        bellhammer["Bell and Hammer<br/>early 1800s CE"] --> crown["Crown and Anchor<br/>by 1821 CE"] --> oldmaid["Old Maid<br/>1831 CE"] --> asalto["Asalto<br/>19th century CE"] --> ecarte["Écarté<br/>19th century CE"]
    end
    subgraph r7[" "]
        direction LR
        snakes["Snakes and Ladders<br/>18th–19th century CE"] --> bezique["Bézique<br/>1847 CE"] --> baccarat["Baccarat<br/>1847 CE"] --> hares["Hare and Hounds<br/>1886 CE"] --> ludo["Ludo<br/>1896 CE"]
    end
    subgraph r8[" "]
        direction LR
        mahjong["Mahjong<br/>mid-1800s CE"] --> out(["On to Wing V"])
    end
    r0 --> r1
    r1 --> r2
    r2 --> r3
    r3 --> r4
    r4 --> r5
    r5 --> r6
    r6 --> r7
    r7 --> r8
```

| Exhibit | Date | Rules | Scribe | Pass-and-play | Online | Undo | Hint | Saved |
| --- | --- | --- | :---: | :---: | :---: | :---: | :---: | :---: |
| [Fox and Geese](foxgeese.md) | by c. 1300 CE | Rules survive in tradition | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [The New Queen](newqueen.md) | c. 1475 CE | Rules survive in writing | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Draughts](draughts.md) | c. 1100s – 1500s CE | Rules survive in tradition | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Primero](primero.md) | 1526 CE | Rules reconstructed | ✓ | ✓ | ✓ | · | · | ✓ |
| [International Draughts](idraughts.md) | c. 1550 – 1700 CE | Rules survive in writing | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Pachisi (Chaupar)](pachisi.md) | 16th century CE | Still played, and the ancestor of Ludo | ✓ | ✓ | ✓ | · | ✓ | · |
| [Court Cards](courtcards.md) | c. 1565 CE | Packs survive (display) |  |  |  |  |  |  |
| [The Game of the Goose](goose.md) | c. 1575 CE | Rules survive in print | ✓ | ✓ | ✓ | · | · | · |
| [Vingt-et-un](vingtun.md) | by 1611 CE | Rules survive in print | ✓ | ✓ | ✓ | · | · | ✓ |
| [Ombre](ombre.md) | early 1600s CE | Rules survive in print | ✓ | ✓ | ✓ | · | · | ✓ |
| [Cribbage](cribbage.md) | 1630s CE | Still played | ✓ | ✓ | ✓ | · | · | · |
| [Cards Not for Playing](notforplay.md) | 1685 – 1805 CE | Examples survive (display) |  |  |  |  |  |  |
| [Faro](faro.md) | 1688 CE | Rules survive in print | · | ✓ | ✓ | · | · | ✓ |
| [Peg Solitaire](pegs.md) | by 1697 CE | Still played | · | · | · | ✓ | ✓ | · |
| [Dominoes](dominoes.md) | 18th century CE | Still played | ✓ | ✓ | ✓ | · | · | · |
| [Scopa](scopa.md) | 18th century CE | Still played across Italy | ✓ | ✓ | ✓ | · | · | ✓ |
| [Briscola](briscola.md) | 18th century CE | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Tablut](tablut.md) | 1732 CE | Rules partly read | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Pope Joan](popejoan.md) | 1732 CE | Rules survive in print | ✓ | ✓ | ✓ | · | · | ✓ |
| [Whist](whist.md) | 1742 CE | Rules in print since 1742 | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Nain Jaune](nainjaune.md) | 1760 CE | Rules in print since 1760 | ✓ | ✓ | ✓ | · | · | ✓ |
| [Lotto](lotto.md) | 1778 CE | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Patience](patience.md) | 1788 CE | Still played | · | · | · | ✓ | ✓ | ✓ |
| [Cassino](cassino.md) | 1792 CE | Rules survive in print | ✓ | ✓ | ✓ | · | · | ✓ |
| [Roulette](roulette.md) | 1796 CE | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [The Game of Hope](hope.md) | c. 1799 CE | Rules survive in print | ✓ | ✓ | ✓ | · | · | · |
| [Durak](durak.md) | traditional | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Craps](craps.md) | c. 1805 CE | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Skat](skat.md) | c. 1810 CE | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Bell and Hammer](bellhammer.md) | early 1800s CE | Rules survive in print | ✓ | · | ✓ | · | · | ✓ |
| [Crown and Anchor](crown.md) | by 1821 CE | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Old Maid](oldmaid.md) | 1831 CE | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Asalto](asalto.md) | 19th century CE | Rules survive in print | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Écarté](ecarte.md) | 19th century CE | Rules survive in print | ✓ | ✓ | ✓ | · | · | ✓ |
| [Snakes and Ladders](snakes.md) | 18th–19th century CE | Still played today | ✓ | ✓ | ✓ | · | · | · |
| [Bézique](bezique.md) | 1847 CE | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Baccarat](baccarat.md) | 1847 CE | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Hare and Hounds](hares.md) | 1886 CE | Rules survive in print | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Ludo](ludo.md) | 1896 CE | Still played | ✓ | ✓ | ✓ | · | ✓ | · |
| [Mahjong](mahjong.md) | mid-1800s CE | Still played today | ✓ | ✓ | ✓ | · | · | ✓ |

## Wing V: The Modern Board Game

With cheap colour printing, board games became products. Publishers in Salem, Springfield, London and Ravensburg sold games about virtue, money and getting ahead, and inventors patented their ideas. This wing runs from the first American board games to the ancestors of games still on the shelf, and ends with Librarium's own.

```mermaid
flowchart TB
    subgraph r0[" "]
        direction LR
        in(["From Wing IV"]) --> agon["Agon (the Queen's Guards)<br/>1842 CE"] --> mansion["The Mansion of Happiness<br/>1843 CE"] --> poker["Poker (Draw Poker)<br/>draw poker by 1850 CE"] --> euchre["Euchre<br/>1850s–60s CE"]
    end
    subgraph r1[" "]
        direction LR
        conquian["Conquian<br/>1857 CE"] --> lifegame["Checkered Game of Life<br/>1860 CE"] --> crokinole["Crokinole<br/>by 1876 CE"] --> pinochle["Pinochle<br/>late 1800s CE"] --> reversi["Reversi<br/>1883 CE"]
    end
    subgraph r2[" "]
        direction LR
        halma["Halma<br/>1883–84 CE"] --> hearts["Hearts<br/>1880s CE"] --> dotsboxes["Dots and Boxes<br/>late 19th century CE"] --> chinese["Chinese Checkers<br/>1892 CE"] --> kriegspiel["Kriegspiel (chess in the dark)<br/>1899 CE"]
    end
    subgraph r3[" "]
        direction LR
        landlord["The Landlord's Game<br/>1904 CE"] --> touring["Touring<br/>1906 CE"] --> lattaque["L'Attaque<br/>1909 CE"] --> gin["Gin Rummy<br/>1909 CE"] --> belote["Belote<br/>1921 CE"]
    end
    subgraph r4[" "]
        direction LR
        bridge["Contract Bridge<br/>1925 CE"] --> salvo["Salvo<br/>1931 CE"] --> eights["Crazy Eights<br/>1930s CE"] --> spades["Spades<br/>late 1930s CE"] --> canasta["Canasta<br/>1939 CE"]
    end
    subgraph r5[" "]
        direction LR
        kalah["Kalah<br/>1940 CE"] --> hex["Hex<br/>1942 CE"] --> pig["Pig<br/>1945 CE"] --> fourrow["Four in a Row<br/>a patent of 1946"] --> shutbox["Shut the Box<br/>by 1958 CE"]
    end
    subgraph r6[" "]
        direction LR
        out(["On to Wing VI"])
    end
    r0 --> r1
    r1 --> r2
    r2 --> r3
    r3 --> r4
    r4 --> r5
    r5 --> r6
```

| Exhibit | Date | Rules | Scribe | Pass-and-play | Online | Undo | Hint | Saved |
| --- | --- | --- | :---: | :---: | :---: | :---: | :---: | :---: |
| [Agon](agon.md) | 1842 CE | Rules survive in print | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [The Mansion of Happiness](mansion.md) | 1843 CE | Rules survive in print | ✓ | ✓ | ✓ | · | · | · |
| [Poker](poker.md) | draw poker by 1850 CE | Rules survive in print | ✓ | ✓ | ✓ | · | · | ✓ |
| [Euchre](euchre.md) | 1850s–60s CE | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Conquian](conquian.md) | 1857 CE | Rules survive in print | ✓ | ✓ | ✓ | · | · | ✓ |
| [The Checkered Game of Life](lifegame.md) | 1860 CE | Rules survive in print | ✓ | ✓ | ✓ | · | ✓ | · |
| [Crokinole](crokinole.md) | by 1876 CE | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Pinochle](pinochle.md) | late 1800s CE | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Reversi](reversi.md) | 1883 CE | Rules survive in print | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Halma](halma.md) | 1883–84 CE | Still played, as Chinese checkers | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Hearts](hearts.md) | 1880s CE | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Dots and Boxes](dotsboxes.md) | late 19th century CE | Rules survive in print | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Chinese Checkers](chinese.md) | 1892 CE | Rules survive in print | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Kriegspiel](kriegspiel.md) | 1899 CE | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [The Landlord's Game](landlord.md) | 1904 CE | Rules survive in the patent | ✓ | ✓ | ✓ | · | · | · |
| [Touring](touring.md) | 1906 CE | Rules survive in the patent | ✓ | · | ✓ | · | · | ✓ |
| [L'Attaque](lattaque.md) | 1909 CE | Rules survive in print | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Gin Rummy](gin.md) | 1909 CE | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Belote](belote.md) | 1921 CE | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Contract Bridge](bridge.md) | 1925 CE | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Salvo](salvo.md) | 1931 CE | Rules survive in print | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Crazy Eights](eights.md) | 1930s CE | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Spades](spades.md) | late 1930s CE | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Canasta](canasta.md) | 1939 CE | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Kalah](kalah.md) | 1940 CE | Rules survive in print | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Hex](hex.md) | 1942 CE | Rules survive in print | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Pig](pig.md) | 1945 CE | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Four in a Row](fourrow.md) | a patent of 1946 | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Shut the Box](shutbox.md) | by 1958 CE | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |

## Wing VI: Games of the World

The other wings follow one long road, from Egypt and Mesopotamia through Europe to the shop shelf. But play has many homelands. This wing gathers games from the Pacific, Africa, Asia and the Americas: some ancient, some first written down by visitors, most still played today.

```mermaid
flowchart TB
    subgraph r0[" "]
        direction LR
        in(["From Wing V"]) --> mutorere["Mū tōrere<br/>first described in 1917"] --> shogi["Shogi (Japanese Chess)<br/>oldest pieces c. 1058 CE"] --> gomoku["Gomoku<br/>named renju in 1899"] --> sugoroku["Sugoroku (the Tōkaidō)<br/>by c. 1700 CE"]
    end
    subgraph r1[" "]
        direction LR
        koikoi["Hanafuda (Koi-koi)<br/>by 1816 CE (Edo period)"] --> karuta["Karuta (the Hundred Poems)<br/>competitions since 1904 CE"] --> ganjifa["Ganjifa<br/>16th century CE"] --> madiao["Ma Diao<br/>by c. 1600 CE"] --> tiengow["Tien Gow (Chinese dominoes)<br/>rules written c. 1610 CE"]
    end
    subgraph r2[" "]
        direction LR
        sicbo["Sic Bo<br/>traditional"] --> teenpatti["Teen Patti<br/>traditional"] --> carrom["Carrom<br/>traditional"] --> doudizhu["Dou Dizhu<br/>20th century CE"] --> makruk["Makruk<br/>traditional"]
    end
    subgraph r3[" "]
        direction LR
        sholo["Sixteen Soldiers (Sholo Guti)<br/>recorded in 1909"] --> baghchal["Bagh-chal (Tigers and Goats)<br/>traditional"] --> jungle["Jungle (Dou Shou Qi)<br/>20th century"] --> zohnahl["Zohn Ahl<br/>recorded in the 1890s"] --> puluc["Puluc (Bul)<br/>recorded in 1906"]
    end
    subgraph r4[" "]
        direction LR
        dudo["Liar's Dice (Dudo)<br/>traditional"] --> truco["Truco<br/>traditional"] --> generala["Generala<br/>traditional"] --> adugo["Adugo (Jaguar and Dogs)<br/>traditional"] --> sungka["Sungka<br/>traditional"]
    end
    subgraph r5[" "]
        direction LR
        konane["Kōnane<br/>by 1778–79"] --> surakarta["Surakarta<br/>first published in 1970"] --> yut["Yut Nori<br/>traditional"] --> janggi["Janggi<br/>traditional"] --> fanorona["Fanorona<br/>traditional"]
    end
    subgraph r6[" "]
        direction LR
        bao["Bao<br/>in verse by the 1820s"] --> morabaraba["Morabaraba<br/>traditional"] --> dara["Dara<br/>traditional"] --> seega["Seega<br/>recorded in the 1820s"] --> tab["Tâb<br/>recorded in the 1820s"]
    end
    subgraph r7[" "]
        direction LR
        nard["Nard (Long Nardy)<br/>traditional"] --> toguz["Toguz Korgool<br/>traditional"] --> dablot["Dablot Prejjesne<br/>recorded in 1921"] --> sahkku["Sáhkku<br/>by 1841 CE"] --> out(["The lectern"])
    end
    r0 --> r1
    r1 --> r2
    r2 --> r3
    r3 --> r4
    r4 --> r5
    r5 --> r6
    r6 --> r7
```

| Exhibit | Date | Rules | Scribe | Pass-and-play | Online | Undo | Hint | Saved |
| --- | --- | --- | :---: | :---: | :---: | :---: | :---: | :---: |
| [Mū tōrere](mutorere.md) | first described in 1917 | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Shogi](shogi.md) | oldest pieces c. 1058 CE | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Gomoku](gomoku.md) | named renju in 1899 | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Sugoroku](sugoroku.md) | by c. 1700 CE | Still played | ✓ | ✓ | ✓ | · | · | · |
| [Hanafuda](koikoi.md) | by 1816 CE (Edo period) | Still played | ✓ | ✓ | ✓ | · | ✓ | · |
| [Karuta](karuta.md) | competitions since 1904 CE | Still played | ✓ | · | · | · | ✓ | ✓ |
| [Ganjifa](ganjifa.md) | 16th century CE | Rules partly reconstructed | ✓ | ✓ | ✓ | · | · | ✓ |
| [Ma Diao](madiao.md) | by c. 1600 CE | Rules partly reconstructed | ✓ | ✓ | ✓ | · | · | ✓ |
| [Tien Gow](tiengow.md) | rules written c. 1610 CE | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Sic Bo](sicbo.md) | traditional | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Teen Patti](teenpatti.md) | traditional | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Carrom](carrom.md) | traditional | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Dou Dizhu](doudizhu.md) | 20th century CE | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Makruk](makruk.md) | traditional | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Sixteen Soldiers](sholo.md) | recorded in 1909 | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Bagh-chal](baghchal.md) | traditional | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Jungle](jungle.md) | 20th century | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Zohn Ahl](zohnahl.md) | recorded in the 1890s | Rules recorded by Culin | ✓ | ✓ | ✓ | · | · | · |
| [Puluc](puluc.md) | recorded in 1906 | Rules survive in writing | ✓ | ✓ | ✓ | · | ✓ | · |
| [Liar's Dice](dudo.md) | traditional | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Truco](truco.md) | traditional | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Generala](generala.md) | traditional | Still played | ✓ | ✓ | ✓ | · | ✓ | ✓ |
| [Adugo](adugo.md) | traditional | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Sungka](sungka.md) | traditional | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Kōnane](konane.md) | by 1778–79 | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Surakarta](surakarta.md) | first published in 1970 | Rules in print since 1970 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Yut Nori](yut.md) | traditional | Still played | ✓ | ✓ | ✓ | · | ✓ | · |
| [Janggi](janggi.md) | traditional | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Fanorona](fanorona.md) | traditional | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Bao](bao.md) | in verse by the 1820s | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Morabaraba](morabaraba.md) | traditional | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Dara](dara.md) | traditional | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Seega](seega.md) | recorded in the 1820s | Rules survive in writing | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Tâb](tab.md) | recorded in the 1820s | Rules survive in writing | ✓ | ✓ | ✓ | · | ✓ | · |
| [Nard](nard.md) | traditional | Still played | ✓ | ✓ | ✓ | · | ✓ | · |
| [Toguz Korgool](toguz.md) | traditional | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Dablot Prejjesne](dablot.md) | recorded in 1921 | Rules survive in print | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Sáhkku](sahkku.md) | by 1841 CE | Still played | ✓ | ✓ | ✓ | · | · | · |

## Wing VII: Games of Reason

Every game in the other wings was made for play, and some later fell into a mathematician's hands. These were made, solved or named by the mathematicians themselves: puzzles for one that hide a proof, and games for two where one side can always win, if only you knew how.

```mermaid
flowchart TB
    subgraph r0[" "]
        direction LR
        in(["From Wing VI"]) --> tangram["Tangram<br/>by 1813 CE"] --> icosian["The Icosian Game<br/>1857 CE"] --> noughts["Noughts and Crosses<br/>1858 CE"] --> fifteen["Fifteen Puzzle<br/>1880 CE"]
    end
    subgraph r1[" "]
        direction LR
        hanoi["Tower of Hanoi<br/>1883 CE"] --> nim["Nim<br/>named 1901 CE"] --> kayles["Kayles<br/>1907 CE"] --> bulls["Bulls and Cows<br/>traditional"] --> sprouts["Sprouts<br/>1967 CE"]
    end
    subgraph r2[" "]
        direction LR
        sim["Sim<br/>1969 CE"] --> out(["On to Wing undefined"])
    end
    r0 --> r1
    r1 --> r2
```

| Exhibit | Date | Rules | Scribe | Pass-and-play | Online | Undo | Hint | Saved |
| --- | --- | --- | :---: | :---: | :---: | :---: | :---: | :---: |
| [Tangram](tangram.md) | by 1813 CE | Still played | · | · | · | ✓ | ✓ | ✓ |
| [The Icosian Game](icosian.md) | 1857 CE | Rules survive in print | · | · | · | ✓ | ✓ | ✓ |
| [Noughts and Crosses](noughts.md) | 1858 CE | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [The Fifteen Puzzle](fifteen.md) | 1880 CE | Still sold | · | · | · | ✓ | ✓ | ✓ |
| [The Tower of Hanoi](hanoi.md) | 1883 CE | Still sold | · | · | · | ✓ | ✓ | ✓ |
| [Nim](nim.md) | named 1901 CE | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Kayles](kayles.md) | 1907 CE | Rules survive in print | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Bulls and Cows](bulls.md) | traditional | Still played | ✓ | ✓ | ✓ | · | · | ✓ |
| [Sprouts](sprouts.md) | 1967 CE | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Sim](sim.md) | 1969 CE | Still played | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

## The end of the hall

From Senet to the Landlord's Game, every table in this hall began with someone deciding how a game should feel. Five thousand years on, people still gather to throw dice, shuffle tiles and corner each other's kings, and Librarium Games carries the tradition on with tables of its own.

[Phoenix Farm](https://librarium.games/phoenix-farm/) · [Calendra](https://librarium.games/calendra/) · [The Great Chase](https://librarium.games/the-great-chase/) · [Royal Threadcount](https://librarium.games/royal-threadcount/)
