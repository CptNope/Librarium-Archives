# The exhibits

The Archives are one long hall in seven wings, walked in date order from the first board games to games still played around the world today. Each exhibit has a placard (history, dates and how sure we are of the rules) and, where the rules are known well enough, a table where the visitor plays the Scribe.

**146 exhibits, 142 of them playable.** Each one also has [a page of its own](games/README.md), with a turn diagram, the rules as played and the Scribe's notes. The hall ends at a lectern featuring Librarium's own games (Phoenix Farm, Calendra, The Great Chase and Royal Threadcount) under an arch signed *Different fables for different tables*.

```mermaid
pie showData
    title Exhibits by wing (playable tables)
    "Wing I · 5 of 6" : 6
    "Wing II · 10 of 11" : 11
    "Wing III · 12 of 12" : 12
    "Wing IV · 38 of 40" : 40
    "Wing V · 29 of 29" : 29
    "Wing VI · 38 of 38" : 38
    "Wing VII · 10 of 10" : 10
```

```mermaid
flowchart LR
    E([Entrance]) --> W1["Wing I<br/>The Dawn of Play<br/><small>c. 3100–2000 BCE</small>"]
    W1 -->|arch| W2["Wing II<br/>Strategy Takes the Table<br/><small>c. 500 BCE – 1000 CE</small>"]
    W2 -->|arch| W3["Wing III<br/>Kings, Cards and Courts<br/><small>c. 480–1450 CE</small>"]
    W3 -->|arch| W4["Wing IV<br/>Printed Boards and Parlour Tables<br/><small>c. 1300–1900 CE</small>"]
    W4 -->|arch| W5["Wing V<br/>The Modern Board Game<br/><small>c. 1840 CE – today</small>"]
    W5 -->|arch| W6["Wing VI<br/>Games of the World"]
    W6 -->|arch| W7["Wing VII<br/>Games of Reason<br/><small>c. 1813–1969 CE</small>"]
    W7 --> L([Librarium lectern])
```

How the **Rules** column reads:

| Status | Meaning |
| --- | --- |
| Unbroken tradition / Still played | The game never stopped being played; we follow today's rules. |
| Survive in writing / in print / in the patent | A historical text gives the rules; the placard names it. |
| Reconstructed / Partly reconstructed | No full rules survive; we play a modern reconstruction and say whose. |
| Lost / Game unknown | Shown on display only; we do not invent rules. |

The **id** used in the plugin's `start` attribute and the debug API is listed for each wing in [WordPress](wordpress.md#exhibit-ids).

## Wing I: The Dawn of Play (c. 3100–2000 BCE)

```mermaid
timeline
    title Wing I · The Dawn of Play
    c. 3100 BCE : Senet : Mehen
    c. 3000 BCE : Başur Höyük pieces
    c. 2800–1900 BCE : The first dice
    c. 2600–2400 BCE : Royal Game of Ur
    c. 2000 BCE : Hounds and Jackals
```

| Exhibit | Date | Rules | In the Archives |
| --- | --- | --- | --- |
| Senet | c. 3100 BCE | Reconstructed (after Kendall, 1978) | Playable |
| Mehen | c. 3100–2300 BCE | Lost | Playable as a reconstruction of our own, and the placard says so |
| Başur Höyük pieces | c. 3000 BCE | Game unknown | On display |
| Royal Game of Ur | c. 2600–2400 BCE | Survive in writing (tablet, c. 177 BCE; Finkel) | Playable |
| The first dice | c. 2800–1900 BCE | Still rolled; the oldest games are lost | Playable as Hazard (by the 14th century), with newly made dice |
| Hounds and Jackals | c. 2000 BCE | Lost | Playable as a modern reconstruction (Howard Carter, 1912) |

Senet's rules were never written down, so the table plays a modern reconstruction (after Kendall). The Royal Game of Ur follows Irving Finkel's reading of a Babylonian rules tablet of c. 177 BCE. The Başur Höyük pieces are shown without rules because none survive. Mehen's rules are lost too; its table plays a reconstruction of our own, labelled as one.

- **Hazard** (at the first dice): English hazard as Hoyle's Games give it by 1790. Each player starts with 10 shillings; the caster stakes 1, 2 or 5 and calls a main of 5 to 9. On the first throw the main nicks, as does 11 with a main of 7 and 12 with 6 or 8; 2 and 3 always throw out, as do other 11s and 12s. Any other total is the chance, thrown for until it or the main comes up. The caster keeps the dice until three losses in a row. The game ends with an empty purse or after 24 mains. Side bets at odds are left out. Three or four can play: the others set the caster's stake, the dice pass clockwise, and an empty purse leaves the table.
- **Mehen:** no rules survive, so the table plays a reconstruction of our own, and the placard and the rules say so. What it keeps from the evidence: a race from the tail at the rim to the head at the centre (Ranke 1920, Piccione 1990, Kendall 2007), and marbles and a lion for each player, the pieces found with the boards. What it invents: four stick dice (1 to 4 white sides, none counting 5); a body of 31 spaces; four marbles each (six under Options); one piece to a space of the body; the head reached without an exact throw; and the lions, which wake in the head when their side's first marble gets home and prowl the coils, turning at each end, moving only to pounce on an enemy marble (or when no marble can move). When neither side has a marble to play, more marbles home wins. Masters's recent reading (2024), in which the players guess at hidden marbles to move, is mentioned on the placard but not played: a swap rule taken from it made every test game run long, as marbles traded places back and forth.
- **Hounds and Jackals:** a modern reconstruction, and the placard says so. It follows the route Howard Carter proposed in 1912, which "Hounds and Jackals in Modern Times" (ISAW Papers 22.4) calls the likeliest. Each side races five pins up its own track of 29 holes to the goal; one pin to a hole, the goal by exact throw. Landing on 20 slides a pin back to 6, and landing on 10 back to 8; holes 15 and 25 (the "good" signs) give another throw. The four stick dice (1 to 4 white sides, none counting 5) are our choice; Carter suggested dice or knucklebones.

## Wing II: Strategy Takes the Table (c. 500 BCE – 1000 CE)

```mermaid
timeline
    title Wing II · Strategy Takes the Table
    by 443 BCE : Petteia
    by 4th century BCE : Liubo : Weiqi (Go)
    by 1st century BCE : Ludus latrunculorum : Duodecim scripta
    by c. 300 CE : Patolli
    Roman era onward : Nine Men's Morris
    6th–7th century CE : Mancala (Oware)
    by 10th century CE : Alquerque
    c. 900–1000 CE : Brandubh : Hnefatafl
```

| Exhibit | Date | Rules | In the Archives |
| --- | --- | --- | --- |
| Petteia | by 443 BCE | Mostly lost | On display (the board is our guess) |
| Liubo | by the 4th century BCE | Lost; reconstructions only | Playable as a reconstruction of our own, and the placard says so (the board after the Mawangdui set) |
| Weiqi (Go) | by the 4th century BCE | Unbroken tradition | Playable on a 9 × 9 board; the 17 × 17 Han-style board is on display |
| Ludus latrunculorum | by the 1st century BCE | Lost | Playable as a modern reconstruction (Locus Ludi, "Piso" rules) |
| Duodecim scripta (Twelve Lines) | 1st century BCE onward | Lost | Playable as a modern reconstruction (Austin and Murray, in the Getty Museum's version) |
| Patolli | by c. 300 CE | Partly recorded (Durán) | Playable as a modern reconstruction (reed mat, beans and stones) |
| Nine Men's Morris | Roman era onward | Survive in tradition | Playable |
| Mancala (Oware) | c. 6th–7th century CE (Aksum) | Survive in tradition (abapa) | Playable |
| Alquerque | by the 10th century CE | Reconstructed (R. C. Bell, from Alfonso X) | Playable |
| Brandubh | c. 900–1000 CE (Ballinderry board) | Reconstructed | Playable, as the king's side |
| Hnefatafl | c. 400–1200 CE (Viking Age) | Reconstructed (Copenhagen rules, 2012) | Playable, as the king's side |

Rule choices, each a modern reconstruction stated as such on the placard:

- **Ludus latrunculorum:** the "Piso" rules of Locus Ludi (University of Fribourg). An 8 × 8 board; twenty counters each, placed one at a time with no captures. Then a counter steps one square orthogonally, and may not step straight back to the square it just left. A counter trapped between the mover and another enemy counter along a line is taken, several at once if so; a counter in a corner is trapped by the two squares beside it; moving between two enemies is safe. The game ends when a player is down to one counter or cannot move, and whoever has taken more wins. House rule: 30 moves each without a capture also ends it.
- **Duodecim scripta:** fifteen pieces and three dice a side, every die used if it can be. Pieces enter on your half of the middle row by the number thrown, then run along the far row right to left and back along the near row; the Scribe enters on the other half and shares the course. No piece leaves the home row until all fifteen are on; a single piece can be hit and must re-enter before anything else moves; two together block. Bearing off from the last six spaces needs exact throws. The route follows the Getty's numbered board; the rules are reconstructions, and the placard says so.
- **Patolli:** the reconstruction most often given today, from Diego Durán's account. 52 houses; six markers and six treasures each; five beans (1 to 4 marks move that many, all five move 10, none costs an offering to Macuilxochitl). A 1 enters a marker on its centre house; markers run the whole circuit clockwise and leave by exact count. No landing on an occupied house except in the centre, where an enemy is sent back and its owner pays a treasure. Dark houses cost a treasure; red tips give another throw. Our choices: a treasure is paid for each completed circuit, the game is one round, and when one side has all six markers home (or after 150 throws each) the side with more treasures wins. A player who cannot pay loses. Three or four can play, each from a centre house of their own: a dark house pays into the offerings, a completed circuit earns a treasure from every other player, and a player who cannot pay is out while the rest play on.
- **Liubo:** no rules survive, so the table plays a reconstruction of our own, and the placard and the rules say so. What it keeps from the sources: six pieces and six sticks a side (the Mawangdui set); the owl, the fish in the water and six tokens to win (the *Book of Ancient Bo*, as quoted by Zhang Zhan); and killing (Lien-sheng Yang, 1947). What it invents: a ring of sixteen stations through the T, L and V marks and the four circles, run the same way round by both sides from opposite T's; the sticks counted 1 to 6 by marked sides, none counting 6; one piece to a station; a piece that comes round to its own T stood on end as an owl; only an owl kills, and never on a T; an owl ending on a T catches a fish (a token). First to six tokens wins, or three for a short game. The Haihun slips of rules found in 2019 are still being read.
- **Hnefatafl:** the Copenhagen rules (Aage Nielsen, Adam Bartley and Tim Millar, 2012), simplified. 24 attackers move first against the king and 12 defenders. Pieces move like rooks; only the king may stop on the throne or the corners, and anyone may pass over the empty throne. Capture by trapping between two of yours; corners are hostile to all, the throne to attackers always and to defenders when empty. The armed king is taken by four attackers, or three beside the throne, and never on the edge. The king wins on a corner; the attackers win by taking him or by surrounding him and every defender. Left out: the shieldwall capture, the exit fort and the ban on repetition. House rule: 150 moves each is a draw.

## Wing III: Kings, Cards and Courts (c. 480–1450 CE)

```mermaid
timeline
    title Wing III · Kings, Cards and Courts
    c. 480 CE onward : Tables (backgammon)
    by c. 600 CE : Chaturanga : Shatranj
    c. 800 CE : Xiangqi
    c. 1030 CE : Chaturaji (described by al-Biruni) : Rithmomachia
    c. 900–1400 CE : Playing cards
    c. 1150–1200 CE : The Lewis Chessmen
    by 1202 CE : Courier chess
    1283 CE : Four Seasons chess (Alfonso X)
    1426 CE : Karnöffel
    c. 1440 CE : Tarot (tarocchi)
```

| Exhibit | Date | Rules | In the Archives |
| --- | --- | --- | --- |
| Tables (backgammon) | c. 480 CE onward | Modern backgammon, no cube | Playable |
| Chaturanga | by c. 600 CE | Lost (the elephant's move is unknown) | Playable as a modern reconstruction (after H. J. R. Murray), on an ashtapada board |
| Shatranj | c. 600–1200 CE | Survive in writing (al-Adli, as-Suli) | Playable |
| Xiangqi (Chinese chess) | c. 800 CE | Modern rules, settled by the Song dynasty | Playable |
| Chaturaji (chess for four) | described c. 1030 CE | Partly reconstructed (al-Biruni, read by Murray) | Playable, you and three Scribes |
| Rithmomachia | c. 1030 CE | Never standardised | Playable as a modern reconstruction (Boissière's array, 1556) |
| The Lewis Chessmen | c. 1150–1200 CE | Medieval European chess, partly lost | Playable as a modern reconstruction (after Murray), with simplified figures, not copies |
| Courier chess | by 1202 CE | Survive in print (Selenus, 1616) | Playable on the 12 × 8 board |
| Four Seasons chess | 1283 CE | Partly reconstructed (Alfonso X's Book of Games) | Playable, you and three Scribes |
| Playing cards | c. 900–1400 CE | Earliest games lost | Playable as Piquet (recorded by 1535); the old cards are new designs in old styles |
| Karnöffel | 1426 CE (Nördlingen) | Partly reconstructed (the Swiss Kaiserspiel, the old descriptions) | Playable: four seats in partnerships, partners' hands open |
| Tarot (tarocchi) | c. 1440 CE | Still played as a card game | Playable as a simplified tarocchi for two; trumps on display (new paintings in the Milan style) |

Rule choices:

- **Chaturanga:** no rules survive from its own time, so the table plays H. J. R. Murray's reconstruction: shatranj's rules under the Sanskrit names. The gaja (elephant) leaps two squares diagonally like the alfil, the mantri steps one diagonally, the padati promotes to a mantri, and you win by checkmate, stalemate or baring the raja. Other reconstructions move the gaja differently; the placard says so.
- **Rithmomachia:** a modern reconstruction. Claude de Boissière's 1556 array (as set out by J. F. C. Richards and Jeff Joyner) on an 8 × 16 board: rounds move one square, triangles two and squares three, orthogonally and never leaping, the pyramid one to three. Captures are the four classic ones: meeting (move onto an equal enemy), and after your move, assault (your piece times the empty squares between makes the enemy), ambuscade (two pieces either side add up to it) and siege (closed in on four sides). Pyramids are taken only whole. Win by taking the pyramid or five pieces; after 150 moves each, the more pieces taken wins.
- **Medieval chess** (at the Lewis chessmen): a modern reconstruction after Murray of chess around 1200: shatranj's moves under European names (the queen steps one square diagonally, the bishop leaps two). Only checkmate wins; stalemate, bare kings and fifty quiet moves each are draws, since medieval rules on these varied. The later first-move leaps of king and queen are left out.
- **Courier chess:** Selenus's game of 1616: rook, knight, bishop (alfil), courier, sage, king, queen (fers), schleich, courier, bishop, knight, rook, with pawns in front. The opening leaps (rook pawns, queen's pawn and queen, two squares each) are made before you start. A pawn becomes a queen on the last rank at once. Stalemate is not recorded, so it is a draw.
- **Piquet** (at the playing cards): Cavendish's rules (1882) after pagat.com. The visitor marks discards and exchanges; declarations are made for both players, in full and without sinking. Pique, repique, capot and carte blanche all count. A partie of six deals with the Rubicon reckoning shown at the end, or a short game of two deals; a tie is a draw.
- **Chaturaji:** al-Biruni's game as H. J. R. Murray read it, each of the four armies for itself. Two ordinary dice: 1 or 5 moves the king or a pawn, 2 the boat, 3 the horse, 4 or 6 the elephant; each die is one optional move, in either order. The elephant moves like a rook and the boat jumps two squares diagonally; there is no check, and kings are captured. A pawn on the far edge becomes the piece whose line it reached, but only if that piece has been lost. A boat that completes a square of four boats takes the other three. Captures score king 5, elephant 4, horse 3, boat 2, pawn 1. A player without a king is out, and that army stays on the board. You win by being the last king standing (taking all three yourself is chaturaji) and lose with your king; after 30 rounds the highest score among the kings left wins. Left out: partnerships, the throne rule (sinhasana) and ransoming kings, on which accounts differ.
- **Four Seasons chess:** Alfonso X's acedrex de los quatro tiempos as Murray and Bodlaender read it, each army for itself and without dice. Armies of king, rook, knight, alfil and four pawns start in the corners (you are Red, in a1); Green moves first and play goes Green, Red, Black, White. The alfil leaps exactly two squares diagonally; pawns step one square without a double step, two of each army's pawns going along the files and two along the ranks, and become generals (one square diagonally) at the edge. You may not leave your king in check. A player checkmated is out and the whole army passes to the mater; taking a king counts the same; a player stalemated is out and the army leaves the board. Mates and stalemates are judged as soon as a move is made. The last army left wins; after 60 rounds the strongest army still in play wins (rook 5, knight 3, general 2, alfil 1½, pawn 1). The centre diagonals are decoration.
- **Karnöffel:** a reconstruction after the Swiss Kaiserspiel and the descriptions gathered by Wikipedia and David Parlett. Four players in partnerships, five cards each, the first dealt face up; the lowest face-up card chooses the suit. Nobody need follow suit. The chosen Unter (the Karnöffel) beats everything; the seven (the Devil) beats all but the Karnöffel when led and may not be played to the first trick; the six (Pope) and two (Emperor) beat everything below them; the three, four and five beat all but kings, kings and Obers, and kings, Obers and Unters. Three tricks win the deal. Partners' hands are open to each other, after Parlett's note that partners advised each other freely. The old game's raising of the stake during the deal is left out: a deal is worth a point, and the game is to 5 or 7.
- **Tarocchi:** the rules of the first tarot games of the 1440s were never written down, so the table plays a simplified two-player game built on what every tarot game still shares: follow suit, trump if you cannot, and the Fool as an excuse. Thirteen cards each; kings 5, queens 4, knights 3, jacks 2, trumps I and XXI and the Fool 5, and 1 for each trick.

## Wing IV: Printed Boards and Parlour Tables (c. 1300–1900 CE)

```mermaid
timeline
    title Wing IV · Printed Boards and Parlour Tables
    by c. 1300 CE : Fox and Geese
    12th–16th century CE : Draughts
    c. 1550–1700 CE : International draughts
    c. 1475 CE : The New Queen (chess)
    1526 CE : Primero
    16th century CE : Pachisi
    c. 1565 CE : Court Cards
    c. 1575 CE : The Game of the Goose
    by 1611 CE : Vingt-et-un
    early 1600s CE : Ombre
    1630s CE : Cribbage
    1685–1805 CE : Cards Not for Playing
    1688 CE : Faro
    by 1697 CE : Peg Solitaire
    18th century CE : Dominoes : Scopa : Briscola : Snakes and Ladders
    1732 CE : Tablut : Pope Joan
    1742 CE : Whist (Hoyle)
    1760 CE : Nain Jaune
    1778 CE : Lotto
    1788 CE : Patience
    1792 CE : Cassino
    1796 CE : Roulette
    c. 1799 CE : The Game of Hope
    late 18th century CE : Durak
    c. 1805 CE : Craps
    c. 1810 CE : Skat
    early 1800s CE : Bell and Hammer
    by 1821 CE : Crown and Anchor
    1831 CE : Old Maid
    19th century CE : Asalto
                    : Écarté
    1847 CE : Bézique : Baccarat
    mid-1800s CE : Mahjong
    1886 CE : Hare and Hounds
    1896 CE : Ludo
```

| Exhibit | Date | Rules | In the Archives |
| --- | --- | --- | --- |
| Fox and Geese | by c. 1300 CE | Survive in tradition; many local variants | Playable, as the fox |
| The New Queen (chess) | c. 1475 CE | Survive in writing (*Scachs d'amor*; Lucena) | Playable as modern chess; the old firzan and the new queen stand beside the board |
| Draughts | c. 1100s–1500s CE | English draughts (checkers) | Playable |
| International draughts | c. 1550–1700 CE (the Netherlands) | Survive in writing (FMJD) | Playable, as white |
| Primero | 1526 CE (Berni); Florio 1591 | Reconstructed (du Coeur, pagat.com) | Playable: the English game for two to six, with vying, one exchange and the rest |
| Pachisi (chaupar) | 16th century CE | Still played; ancestor of Ludo | Playable for two (you play two partner colours), or four in two teams; short or full game |
| Court Cards | c. 1565 CE (Rouen) | Packs survive | Display: an easel of court figures from French, English, German and Italian packs, and a double-ended queen |
| The Game of the Goose | c. 1575 CE | Survive in print | Playable |
| Vingt-et-un | by 1611 CE (Spain, as veintiuno); French rules 1817, Hoyle 1800 | Survive in print; still played as Pontoon and blackjack | Playable: a banker against two to five punters, with chips |
| Cribbage | 1630s CE | Still played | Playable: six-card cribbage for two, five-card for three, or four in partnerships, to 61 or 121, pegged on a board |
| Cards Not for Playing | 1685–1805 CE | Examples survive | Display: card money, Grace's Card, an admission card, Voltaire's note, an invitation |
| Faro | 1688 CE (pharaon); the American West | Survive in print | Playable against the bank, alone or with up to five other punters: flat and coppered bets, high card and calling the turn, with a case keeper |
| Peg Solitaire | by 1697 CE (France: the *Mercure galant*, August 1697) | Still played | Playable alone: the English board of 33 holes or the French of 37, with Undo and Hint |
| Dominoes | 18th century CE (Europe) | Still played | Playable: the Draw game for two to four |
| Scopa | 18th century CE (Naples) | Still played | Playable: Scopa for two or three, or scopone for four, to 11 or 21, with Italian cards |
| Briscola | 18th century CE; its French parent in print 1718 | Still played | Playable: for two, one deal or the best of three, with Italian cards |
| Tablut | recorded 1732 CE (Linnaeus) | Partly reconstructed | Playable, as the king's side |
| Pope Joan | 1732 CE (Pope Julius) | Survive in print | Playable: three to eight players and a dead hand, on a board of eight compartments |
| Whist | 1742 CE (Hoyle) | Survive in print; short whist still played | Playable: you and a Scribe partner against two Scribes |
| Nain Jaune | 1760 CE (*L'Avantcoureur*); the rules of 1789 | Still played | Playable: three to eight players, on a board of five compartments |
| Lotto | 1778 CE (*Le Lotto*); drawn in Italy by about 1530 | Still played, as bingo and tombola | Playable: a ticket each of fifteen numbers, first to a row or to a full ticket |
| Ombre | early 1600s CE (Spain); English rules 1660 | Survive in print; still played as l'Hombre | Playable: three-handed at a three-cornered table, Entrada and Solo |
| Roulette | 1796 CE (the Palais-Royal); one zero, Homburg, 1843 | Still played | Playable: two purses against the bank over twelve spins, on the wheel with one zero or with two |
| Cassino | 1792 CE (Robert Long) | Survive in print | Playable: for two to four (four in partnerships), to 21, sweeps optional |
| Bell and Hammer (Glocke und Hammer) | early 1800s CE (Vienna); English edition 1816 | Survive in print (Ravensburger, 1974) | Playable: two to six, the auction of five cards and the eight dice |
| The Game of Hope | c. 1799 CE (Nuremberg) | Survive in print | Playable: two to four, over thirty-six picture cards |
| Durak | late 18th century CE (said; Russia) | Still played | Playable: two to six, podkidnoy (throw-in) durak |
| Skat | c. 1810 CE (Altenburg) | Still played; international rules of 1999 | Playable: three-handed, bidding, the skat, suit, grand and null |
| Old Maid | 1831 CE (Eliza Leslie, for the rules in English) | Still played | Playable: two to six, or Black Peter with the odd jack |
| Asalto | 19th century CE (Germany) | Survive in print | Playable: 24 soldiers against 2 officers; officers must take, or may be huffed |
| Écarté | 19th century CE (Paris); Cavendish 1886 | Survive in print | Playable: two-handed, proposals and the exchange, to 5 |
| Patience | 1788 CE (first in print, Germany) | Still played | Playable: Klondike, draw one or three, played alone, without the Scribe |
| Snakes and Ladders (gyan chaupar) | 18th–19th century CE | Still played | Playable, with virtues and vices from an old Indian board |
| Craps | c. 1805 CE (New Orleans); Winn's cloth, c. 1907 | Still played | Playable: Pass, Don't Pass and three first-throw bets, two purses against the bank over ten games |
| Crown and Anchor | by 1821 CE (Hyde Park) | Still played | Playable: six signs, three dice, two purses against the bank over twelve throws |
| Baccarat | 1847 CE (Van-Tenac) | Still played | Playable: chemin de fer for two, sixteen deals |
| Bézique | 1847 CE (Paris); England 1861 | Still played | Playable: two-handed Bézique with two packs, to 1,000 or one deal |
| Hare and Hounds | 1886 CE (France) | Survive in print | Playable as either side: three hounds against a hare |
| Ludo | 1896 CE | Still played | Playable: two to four, from the corners, one die |
| Mahjong | mid-1800s CE | Still played | Playable at a table of four: you and three Scribes |

Rule choices:

- **Fox and Geese** is played on the plain cross board (no diagonal lines) with 13 geese that may move forward or sideways but never back. A **house rule** lets the fox win if the geese go twenty moves each without advancing or losing a goose: without it, games with sideways moves can go on forever.
- **International draughts:** the FMJD rules. Men step forward and capture forward or backward; captures are compulsory and you must take the most pieces you can; taken pieces stay on the board until the move ends and none may be jumped twice; a man is crowned only if its move ends on the far row; kings fly. The one draw rule we keep is twenty-five moves each of kings alone, with nothing taken.
- **Chess:** modern rules, with castling and en passant. Pawns always promote to a queen; there is no draw by repetition, but stalemate, bare kings and the fifty-move rule are draws.
- **Pachisi:** six cowries (2, 3, 4, 5; one mouth up is 10, none 25, all six 6). A 6, 10 or 25 is a grace and earns another throw, as does a capture. Each colour's first piece may come out on any throw, later ones only on a grace. Castles are safe and can't be entered while the enemy holds them. No throw is 1, so a piece may not stop on the last square before home. The short game gives each colour two pieces (about a hundred throws), the full game four. Four can play as two teams, each with one colour: yellow and blue against cream and green.
- **The Goose:** a throw of 9 from the start goes to 26 (6 and 3) or 53 (5 and 4), whenever the piece is at the start, since geese every nine squares would otherwise fly it straight home. With two players, the Well and the Prison hold a player for two and three turns instead of until someone else arrives.
- **Cribbage:** the standard two-player six-card game. The Scribe deals first and the deal alternates; the play, the go and the show are scored for you, and pegs leapfrog along the board. One game to 61 by default, or 121 (a lurch is noted but not doubled). Three play with five cards each, one each to the crib and one from the pack; four play in partnerships, five cards each and one each to the crib.
- **Dominoes:** the Draw game for two from pagat.com: seven tiles each, draw from the boneyard until you can play but never the last two, and the lower pip count wins when the hand ends. One hand is played rather than a game to 100. Three or four play with five tiles each; the hand is blocked when no one can play, and the fewest pips wins.
- **Tablut:** Linnaeus's 9 × 9 game read as most players read it today: the Muscovites move first, the king escapes to any edge square, he is armed, and he is captured by two except on or beside the throne (four, or three and the throne). Only the king may stop on the throne. House rule: a hundred moves each without a result is a draw.
- **Whist:** short whist as on pagat.com: thirteen cards each, the dealer's last card turned for trumps, a point for every trick over six, honours (4 for all four, 2 for three; not for a side at four), tricks before honours, and one game to 5 points rather than a rubber. Gentle and Fair Scribes play some cards carelessly; Sharp plays every card by the book (cash winners, second hand low, third hand high, ruff when an opponent is winning).
- **Scopa:** two players with the 40-card Italian pack, as on pagat.com. A card must take a single card of its value if there is one, otherwise any set adding up to it; clearing the table is a scopa except on the last play. A table dealt with three or four kings is dealt again. Hands score cards, coins, the settebello and the primiera; the first to 11 (or 21) wins, and a tie at the target plays another hand. Three play each for themselves; four play scopone, partners across, nine cards each and four on the table, one deal to a hand.
- **Bézique:** two-handed Bézique with 64 cards, as on pagat.com: one meld after each trick won while the stock lasts, chosen from a list; a card may count again in another kind of meld but never the same kind, a marriage cannot be taken out of a sequence, and every meld needs a card from the hand. The seven of trumps scores 10 when turned up, swapped or shown. After the stock, melds return to the hand and you must follow suit, win if you can, and trump if void. Brisques and the last trick score 10 each; a game is to 1,000, or one deal.
- **The Pack switch** at Piquet, Karnöffel, Primero, Whist, Cribbage, Scopa, Bézique, Euchre, Ombre, Cassino, Conquian, Skat, Pinochle, Pope Joan, Nain Jaune, Hearts, Vingt-et-un, Briscola, Crazy Eights, Truco and Belote redraws the cards in French, German, Swiss or Latin suits, and the messages name them to match (leaves, bells and acorns; Ober and Unter; cups, coins and swords). The suits are matched as players matched them: spades with leaves, shields and swords; hearts with hearts, roses and cups; diamonds with bells and coins; clubs with acorns and batons. The game does not change.
- **Vingt-et-un:** the French rules of 1817, with Hoyle's passing of the bank (1800). A 52-card pack; the court cards count 10, an ace 1 or 11. Every punter stakes 1 to 5 chips; the banker, chosen by lot, then deals two cards each, one at a time. A natural (ace and ten-card) is paid double at once; a banker's natural takes double from every punter except one with a natural, between whom nothing changes hands. Each punter sticks or draws in turn, and one who goes over 21 pays at once; the banker then turns up and plays: over 21, it pays every punter still in; otherwise it pays each higher hand and is paid by each lower one, and a tie stands off (in both the French rules and Hoyle). The first punter with a natural takes the bank at the next deal, or, with that rule off under Options, the bank passes to the left every deal. Each player starts with 50 chips; twelve or twenty-four deals. Later additions, such as the five-card trick of Pontoon and the doubling and splitting of blackjack, are left out.
- **Peg Solitaire:** the English board of 33 holes, the centre empty, or the French of 37, the hole in the middle of the second row empty (the French board cannot be solved from an empty centre). Jump a peg over a neighbour, along a row or column, into an empty hole, and take the peg jumped over. One peg left solves it; one in the centre, on the English board, is the classic finish. There is no Scribe; Undo and Hint are open (Hint follows a known solution, or searches one out from where you are), and Give up ends the game.
- **Crokinole and Carrom:** the hall works each shot out as moving discs, in steps of at most five millimetres, with sizes and weights from the published laws. How quickly a board slows a disc, how much the pegs and cushions give and how far a finger strays are our choices, made so that a good shot is likely and never certain. Both are for two here; four can play them as partners. At Crokinole the rules are the World Championship's, and the length of a game is chosen. At Carrom the laws about hands, time and the umpire are left out, the hall chooses where a due is put, and a board of three hundred strokes is stopped.
- **The Game of Hope:** the leaflet's rules, from the English translation of the British Museum's copy. It sends a woman from the Heart to the Youth and a man to the Girl; here the player chooses. A stake of eight marks and a purse of twenty more are the hall's, within the leaflet's six to eight. The leaflet does not say what a player on a double does next; here they are freed and move it. Forfeits and songs are left out. Hechtel's date puts it in Wing IV.
- **Durak:** podkidnoy durak after pagat.com and Wikipedia: 36 cards, six each, the turned-up trump drawn last, the lowest trump attacking first, beating with a higher card of the suit or any trump, throwing in on ranks already played (six at most, and no more than the defender held), picking up after any last throw-ins, drawing attacker first and defender last, and the last with cards the fool. Two to six players under Options. Our choices: only the principal attacker and the defender's other neighbour throw in, at every size of table, one card at a time, each beaten before the next; and a game whose cards only go round, with the talon gone, stops after thirty attacks with none beaten off and no one going out, the player holding most cards being the fool.
- **Patience:** Klondike, after the usual rules: build down in alternating colours, kings to empty columns, foundations up by suit, unlimited passes through the stock (draw one or three). Cards may come back down from a foundation. Once every card is face up and the stock is spent, the rest go up by themselves. There is no Scribe; Undo and Hint are open, and Give up ends the game.
- **Euchre:** four-handed, after pagat.com, with American scoring to 10: one round of ordering up the turned card, then a round of naming another suit; everyone passing twice throws the deal in (no "stick the dealer"). Going alone is declared once trumps are made rather than with the bid. With the Joker (the Best Bower, top trump), a Joker turned up makes the dealer's side the makers and the dealer names trumps.
- **Ombre:** three-handed, after pagat.com and Wikipedia. A 40-card pack; nine cards each and a talon of thirteen. Bids, low to high: Entrada (name trumps, exchange) and Solo (name trumps, no exchange); a pass is final, and if all three pass the deal moves on. The Ombre exchanges first at Entrada, then each defender in turn from what is left. Matadors (spadille, manille, basta) are forced only by a higher matador. Sacada: each defender pays the stake (1, or 3 at Solo); puesta: the Ombre pays each; codille: the Ombre pays each, and the defender with most twice. Vuelta, the lower bids, the vole and the surrender are left out. Six or twelve deals.
- **Cassino:** two-handed, after Wikipedia and pagat.com: four cards each and four to the table, then four each until the pack is spent; pairing (court cards one at a time), combining, single builds that anyone may raise while holding the new total, and multiple builds that cannot be raised. As Hoyle recommends, the owner of a build may not trail. Combining a build with loose cards is left out. Scoring 11 a deal; sweeps are an option. Game to 21. Three play each for themselves, four in partnerships across the table.
- **Skat:** the international rules of 1999 after pagat.com: the auction (middlehand to forehand, then rearhand to the survivor; forehand may play at 18 if nobody bids), picking up the skat or playing hand, suit games, grand and null with their values, matadors with or without, schneider and schwarz, and the overbid rule. Announced schneider and schwarz, the open games and null ouvert are left out, and so is the extra 50 a won game earns in tournament scoring. Six or twelve deals; the highest score wins.
- **Primero:** John Florio's English game for two, with Cardano's and Minsheu's hands and values: a 40-card pack, an ante of one, two cards and a round of vying (vie, see, vie again, pass or fold; two vies a round), two more cards, one exchange of up to two cards, and a second round in which three counters, the rest, end the vying. Hands rank chorus, fluxus, supremus (ace, six and seven of a suit, 55), primero and numerus; ties go to the elder hand. Ten hands of 30 counters each, or until one player is out. Three to six can play: the vying goes round from the dealer's left, nobody may vie more than every other player still in can meet, and of equal hands the one nearer the dealer's left wins.
- **Faro:** after Wikipedia and pagat.com: the soda burned, then twenty-four turns of the bank's card and yours, and the last turn with the hock. Bets on a rank, open or coppered (a copper reverses the bet), at most ten checks a rank, and the high card bar; a split takes half the bet on that rank (at least one). Calling the turn pays four for one, or one for one with a pair among the three. Bets split between two ranks are left out, and the bank is never short of money. The game is one deal from the box with 50 checks. Up to six can punt against the same bank, each with their own colour of checks, betting in turn before each turn is dealt.
- **Pope Joan:** after Parlett and Wikipedia: the dealer dresses the board (Pope 6, Matrimony and Intrigue 2, the others 1), ten cards each and ten to the dead hand, which also takes the turned-up trump. A turned honour or Pope wins its well for the dealer at once. Runs go up the suit until a king, the dead hand or the missing eight of diamonds; Matrimony and Intrigue need both their cards played by one player. The first player out takes Game and a counter for each card still held, except from the Pope's holder. Four or eight deals; unclaimed stakes stay on the board. Three to eight can play: the cards are dealt evenly round the players and the dead hand, which takes any left over.
- **Craps and Crown and Anchor:** two purses of twenty counters bet against the bank, as at Roulette. At Craps the Pass, Don't Pass (12 barred), Field, any seven and any craps are offered, and the last three only on the first throw; come bets, odds and place bets are left out, and the thrower keeps the dice until a seven beats the point. At Crown and Anchor the players take turns to throw, where the old game had the banker throw.
- **Baccarat:** chemin de fer as a game for two, with one pack, shuffled when fewer than twelve cards are left, where a casino uses six. Stakes of 1, 2 or 5 and sixteen deals are the hall's. Punto banco, in which nobody chooses anything after the bet, is described on the placard but not played.
- **Lotto and Roulette:** both are played for two at one table. At Lotto the players take turns at the bag, and numbers nobody holds are drawn past, so a game takes a few minutes. At Roulette both bet against the bank, twenty counters each, and the fuller purse after twelve spins wins; bets across two, three, four or six numbers are left out, and so is the French rule that gives back half an even bet on zero.
- **Nain Jaune:** the rules of the *Encyclopédie méthodique* (1789), as Wikipedia gives the modern game: every player stakes 1 to 5 on the five compartments at each deal (the ten of diamonds, the jack of clubs, the queen of spades, the king of hearts and the Dwarf, the seven of diamonds); 15, 12, 9, 8, 7 or 6 cards each for three to eight players, the rest a talon nobody plays. Runs go up the ranks in any suit; a player who holds the next rank must play it, and when they are sans it, the first player to their left who holds it goes on; a king, or a rank nobody holds, ends the run. The first out is paid the pips left in every hand (courts 10), and an honour still held pays its compartment as much again (*bête*); out at the first turn is an Opera, which sweeps the board. A deal each (or two), or until someone cannot stake; 120 counters each. The 1760 game, with runs in suit, stops called hocs and only the dealer staking, is told on the placard but not played. Sources differ on the queen's and the king's suits; the hall follows the French ones.
- **Bell and Hammer:** Ravensburger's rules of 1974, after Glonnegger and the German Wikipedia: 36 counters each, 4 each into the pot; the five cards auctioned in a random order, the highest bid paying into the pot (if nobody bids, the hall gives the card to the auctioneer for one counter); then eight dice thrown in turn, each marked on one face (1 to 6 pips, a bell, a hammer). Pips take from the pot, for the thrower or the owner of the symbol shown (the Bell and Hammer for both); no pips pay the Schimmel one counter, from the thrower or the symbol's owner; the first throw worth more than the pot opens the Inn, which is paid the difference from then on; nobody pays themselves. The game ends when a throw empties the pot exactly, or is called after 400 throws. Buckland's English rules of 1816, with an Auctioneer, Mine Host and rounds until one player holds every counter, are told but not played. Two to six players, chosen in Options.
- **Old Maid:** the queen of clubs is taken out and pairs are made by rank alone, as pagat.com has it for a standard pack; Leslie took out three queens and left one. Pairs are laid down for you, and whichever back you click, the card that comes away is chance.
- **Briscola:** for two, after pagat.com. The points taken are shown, which at a table you would have to remember. Four-handed play in partnerships, with its signals, is left out.
- **Hare and Hounds:** the French Military Game of eleven points and twenty-two lines, from Lucas (1887). The hounds start at one end and move first; ten hound moves in a row without an advance lose, the usual limit now, where Lucas lets the players agree a number of moves. The Scribe has the whole game worked out, and the numbers match his: the side with three wins in at most twelve moves.
- **Asalto:** the German form, in which soldiers may not use the level lines except at the top of the side arms (the red lines on the board). The officers always begin on the same two points, where players may choose. An officer must take when it can; the old penalty, the huff, is under Options. Accounts differ on who moves first; here the soldiers do.
- **Écarté:** after Wikipedia: 32 cards ranking king, queen, jack, ace, ten down to seven; five each, a turned king scoring 1 for the dealer; the non-dealer proposes or plays, the dealer accepts or refuses, and after an accepted proposal the proposer exchanges first and the dealer must take at least one card; the king of trumps is announced for its holder. Follow suit and head the trick if you can, trump if you cannot follow. The point 1, the vole 2, and 2 against a player who played without proposing, or refused the first proposal, and lost. Game to 5.
- **Ludo:** two players, red and yellow, from opposite corners. A six brings a token out or moves one, and earns another throw; landing on an enemy token sends it to its yard; your home column is safe; the finish needs the exact throw. There are no blocks or safe squares on the track. Three or four can play, from the other corners.
- **Mahjong:** a basic Chinese game with the 136 tiles (no flowers or seasons). Go out with four sets and a pair, seven pairs or the thirteen orphans. You may claim a discard for a pung or kong from anyone, a chow only from the player on your left, and a win from anyone; a win beats a pung or kong, which beats a chow. A kong draws a replacement tile. There is no scoring: whoever goes out first wins the hand, and an empty wall is a draw.

## Wing V: The Modern Board Game (c. 1840 CE – today)

```mermaid
timeline
    title Wing V · The Modern Board Game
    1842 CE : Agon
    1843 CE : The Mansion of Happiness
    1850 CE : Draw poker in print
    1850s–60s CE : Euchre and the Joker
    1857 CE : Conquian
    1860 CE : The Checkered Game of Life
    by 1876 CE : Crokinole
    late 1800s CE : Pinochle
    1883–84 CE : Reversi : Halma
    1880s CE : Hearts
    late 19th century CE : Dots and Boxes
    1892 CE : Chinese checkers
    1899 CE : Kriegspiel
    1904 CE : The Landlord's Game
    1906 CE : Touring
    1909 CE : L'Attaque : Gin Rummy
    1921 CE : Belote
    1925 CE : Contract Bridge
    1931 CE : Salvo
    1930s CE : Crazy Eights
    late 1930s CE : Spades
    1939 CE : Canasta
    1940 CE : Kalah
    1942 CE : Hex
    1945 CE : Pig
    a patent of 1946 : Four in a Row
    by 1958 CE : Shut the Box
```

| Exhibit | Date | Rules | In the Archives |
| --- | --- | --- | --- |
| Agon (the Queen's Guards) | 1842 CE (London) | Survive in print | Playable: set out at the edge, or with the guards placed by turns |
| The Mansion of Happiness | 1843 CE | Survive in print | Playable: all 67 squares of the 1843 Ives board, with a teetotum |
| Poker | draw poker by 1850 CE (Bohn's Handbook) | Still played | Playable: draw poker for three to six with chips, two rounds of betting and a draw, side pots for a player all in |
| Euchre | 1850s–60s CE (the Joker) | Still played | Playable: four seats in partnerships, with the Joker as Best Bower or with 24 cards |
| Conquian | 1857 CE (Mexico City) | Survive in print (Foster, 1897) | Playable: two-handed, the Anglo-American game |
| The Checkered Game of Life | 1860 CE | Survive in print (Bradley's patent, 1866) | Playable on the board of about 1911 |
| Crokinole | by 1876 CE (Perth County, Ontario) | Still played | Playable: two sides of twelve discs, flicked |
| Pinochle | late 1800s CE (America) | Still played | Playable: two-handed to 1,000 or one deal, or auction pinochle for three, or four in partnerships |
| Reversi | 1883 CE | Survive in print; played today as Othello | Playable, from the Othello opening |
| Halma | 1883–84 CE | Still played, as Chinese checkers | Playable, two players with 19 men each, or four with 13 |
| Hearts | 1880s CE (Black Lady, 1909) | Still played | Playable: three to six players, passing, the queen of spades, shooting the moon |
| Dots and Boxes | late 19th century CE | Survive in print (Lucas's *pipopipette*) | Playable, on a 4 × 4 or 5 × 5 grid of boxes |
| Chinese checkers (Stern-Halma) | 1892 CE | Still played | Playable, for two, three, four or six, with ten marbles each |
| Kriegspiel | 1899 CE (Henry Michael Temple) | Still played | Playable: chess with an umpire, each side seeing only its own pieces; against a blind Scribe, with a friend at this screen, or online |
| The Landlord's Game | 1904 CE | Survive in the patent | Playable, on a board read from the patent drawing |
| Touring | 1906 CE (United States) | Survive in the patent | Playable: the 1906 pack of 100 cards, a 50-mile trip finished exactly, for two, three, four (two pairs) or six (three pairs), against the Scribe, with friends at one screen, or online |
| L'Attaque | 1909 CE (Edan's patent) | Survive in print | Playable: 36 pieces a side with hidden ranks, against the Scribe, with a friend at this screen, or online |
| Gin Rummy | 1909 CE (New York) | Still played | Playable: two-handed, knocking, gin and undercuts, to 100 or 50 |
| Belote | 1921 CE (first rules, Paris) | Still played | Playable: four seats, you and North against West and East, to 500 or 1,000 |
| Contract Bridge | 1925 CE (Vanderbilt's scoring) | Still played | Playable: four seats, a full auction, dummy, Chicago or a rubber |
| Salvo | 1931 CE (Starex's pads; older on paper) | Survive in print | Playable: nine ships a side on 10 × 10 seas, a salvo of one shot for each ship afloat, against the Scribe, with a friend at this screen, or online |
| Crazy Eights | 1930s CE, as Eights | Still played | Playable: two to six, to 100, with or without action cards |
| Spades | late 1930s CE (Cincinnati) | Still played | Playable: four seats in partnerships, bidding with nil, bags, to 500 or 250 |
| Canasta | 1939 CE (Montevideo) | Still played | Playable: for two, one hand or to 5,000 |
| Kalah | 1940 CE | Survive in print | Playable, with 3, 4 or 6 seeds a pit |
| Hex | 1942 CE | Still played | Playable on 7 × 7, 9 × 9 or 11 × 11; the swap rule is optional |
| Pig | 1945 CE (Scarne) | Still played | Playable: one die, to 100 or to 50 |
| Four in a Row | a patent of 1946 | Still played | Playable: seven chutes, six deep |
| Shut the Box | by 1958 CE (the Channel Islands to England) | Still played | Playable: tiles 1 to 9 or 1 to 12, three rounds each, lowest total wins |

- **Agon:** the starting places are as the Ludii project records them, and match the picture CSIRO's magazine prints. A captured queen may go back to any empty hexagon, as in the oldest accounts; some later books let the opponent choose. A piece put back can itself capture. The draws, after forty idle turns each or a hundred and twenty in all, are the hall's.
- **The Mansion of Happiness:** every square read from a scan of the 1843 W. & S. B. Ives board, played by the seventeen rules printed with the game (as reprinted for the 1894 edition). A teetotum of 1 to 6. Poverty, the Whipping Post, the Pillory, the Stocks, Prison and Ruin are not counted when moving. The thirteen virtues advance six squares; Audacity, Cruelty, Immodesty and Ingratitude send you back to where you were; the Water (6) carries you to 10 and the Inn (9) to 12. Passion goes to the Water, Idleness to Poverty, the Road to Folly back to Prudence, a Sabbath Breaker to the Whipping Post, a Perjurer to the Pillory, a Drunkard to the Stocks and the Summit of Dissipation to Ruin; a Cheat spends one turn in the House of Correction and a Robber two in Prison, then begin again, unless freed by another player guilty of the same crime. Landing on another counter sends it back to where you came from. Exact count to 67; an overshoot goes to the Seat of Expectation (60), a second one to the start. Left out: two clauses of the rule for crimes on an occupied square. The squares reached by a virtue's six do not act again. You play the red counter against one Scribe.
- **The Checkered Game of Life:** the board of the Milton Bradley Co. edition of about 1911, read from a scan, with Bradley's rules from his patent of 1866 (U.S. 53,561). Only the 32 pale squares are played on. Both counters start at Infancy. A square with a pointing hand cannot be stopped on and carries you to its target (School to College, Industry to Wealth, Gambling to Ruin, Crime to Prison and the rest). Numbered squares score each time you land: Happy Old Age 50, Wealth 10, and 5 each for Happiness, Success, Congress, Honor, College and Fat Office. Landing on the other counter sends it to Jail; Prison costs a move; the square marked Suicide puts a player out. First to 100 wins. The patent does not list what each number of the teetotum allows, so the table follows a modern reproduction (Baldwin Games, 2024): 1 one square up or down, 2 left or right, 3 diagonally, 4 to 6 the same by one or two squares, counting only squares in play; and from Speculation a 3 or 6 goes to Wealth, anything else to Ruin. You play red against one Scribe.

Rule choices:

- **Conquian:** the Anglo-American two-handed game after pagat.com and Foster (1897): 40 cards, ten each; the centre card must be used or turned down (or, if you turned it up yourself, passed); melds only with the centre card; lay off on your own melds; runs from the ace up with the seven next to the jack, up to eight long. A card that fits one of your melds by itself is forced on you (in the old game the opponent chooses whether to force it). Go out by melding all eleven. A hand is drawn if the stock runs out. One hand, or first to three.
- **Pinochle:** two-handed, after pagat.com: twelve cards each, one meld after each trick won while the stock lasts (a run 150, or 110 on a royal marriage already down; marriages 20 and 40; aces, kings, queens and jacks around; the pinochle 40, double 300; the dix 10, the first exchanged for the turned-up trump), then twelve strict tricks. Cards count 11, 10, 4, 3 and 2, and 10 for the last trick. To 1,000 or one deal. Three or four play auction pinochle (after pagat.com): three each for themselves with fifteen cards and a widow of three, four in partnerships with twelve; bids from 200 by tens; every hand counts its meld, the tricks are strict, and the bidder's side must make its bid or lose it.
- **Hearts:** the Black Lady form as usually played today: pass three cards left, right, across, then none; the two of clubs leads; no hearts or queen of spades on the first trick; hearts may not be led until broken; hearts 1 each and the queen 13; shooting the moon gives 26 to every other player. Game to 100 or 50, lowest wins. Three to six can play: the two of diamonds comes out for three, the two of spades too for five, and the threes of diamonds and spades as well for six; there is no pass across at three or five.
- **Reversi** starts from the four centre discs of Othello rather than the empty board of the 1880s. A player with no legal move passes; the game ends when neither can move.
- **Halma:** a man in the far camp may not leave it, and a full far camp with at least one of your men in it wins, so neither side can block by staying home. A house rule ends the game after two hundred moves each. Four can play, one from each corner with 13 men.
- **Dots and Boxes:** closing a box scores it and you must draw again. The Scribe plays the whole of its turn, so it may take several boxes in a row.
- **Chinese checkers:** ten marbles each in opposite points of the star. A move is a step or a chain of hops over single marbles of either colour; nothing is captured. A full far point with at least one of your marbles in it wins. House rule: after a hundred and fifty moves each, more marbles home wins. Three take every other point, four two pairs of facing points, six every point.
- **The Landlord's Game** follows U.S. Patent 748,626 (1904). The board's forty spaces, prices, rents and taxes are read from the patent drawing: Mother Earth, 22 lots priced at ten times their number, four absolute necessities, four railroads, three luxuries, two franchises, Legacy, the Public Park and poorhouse, the jail, and Lord Blueblood's No Trespassing corner. The rules are the patent's, for two players: lot tickets at the start, buy or rent, $100 wages, $5 taxes and fares, $50 luxuries worth $60 at the end, franchise charters, jail with a $50 fine or a double, railroad rides on a double, Bank notes at $5 interest, and the poorhouse. It is three times round by default, or five as in the patent (a table variant). The patent's rule for two checkers sharing a lot is left out, and loans and repayments are made for you.
- **Touring** follows William Janson Roche's patent (U.S. 836,537, 1906) and the 1906 pack: 20 cards of 1 mile, 10 of 3, 10 of 5 and 12 of 10; 15 Go; 3 Collision, 3 Out of Gasoline and 2 Puncture; 8 Hauled In, 8 Gasoline; 4 City Limits and 5 Country. The trip is 50 miles, finished exactly, and starts within city limits (5 miles an hour, no 10-mile cards); Country opens the road to 10 an hour for both cars. A delay costs an hour's run for each hour on it, at the limit in force, taken back from the victim's latest mileage cards, and the remedy and then a Go start the car again. The patent does not say how the cards are dealt, so the hand of five and the draw of one card a turn come from Parker Brothers' later rules, as does the new pack shuffled from the discards and from under the Go and road piles. Delays once played stay out of the new pack, and the trip ends if the pack runs out a fourth time, the car further along winning: both the hall's rules, so that every game finishes. The 100-mile trip the patent also allows is left out: two cars on the 1906 pack use up the small cards before both can finish exactly. The cards are painted for the hall, not copied from the old packs.
- **L'Attaque** follows Hermance Edan's game as Gibsons sold it, after Wikipedia and a translation of the French rules: a 9 × 10 board with three lakes of two squares, 36 pieces a side (a Commander-in-chief, a Brigadier General, two Colonels, two Commandants, four each of Captains, Lieutenants, Sergeants and Sappers, eight Scouts, a Spy, the Flag and four Mines), set out on each side's four rows with the ranks hidden. A piece moves one square forward, back or sideways; Scouts may run any distance forward or sideways. A piece attacks only the square in front of it or beside it; both are shown, the lower rank is taken and equal ranks both; the Spy takes the Commander-in-chief when it attacks, a Mine takes any attacker but a Sapper, Scouts cannot take each other, and a Scout that wins stays where it stood. Take the Flag, or leave the other side nothing that moves. The board's lakes in columns two, five and eight, and the draw after 200 moves without a capture, are the hall's. With a friend at this screen each army is shown only behind a hand-off screen; online, the server sends each side the other army as backs until a fight shows them.
- **Crazy Eights:** the basic game and the common special cards as pagat.com gives them, out of dozens of local versions: queens skip, aces turn the play round, twos make the next player take two. You may draw even when you could play. Calling "last card" is left out, and playing to 100 is the hall's.
- **Salvo** is the pencil-and-paper game the pads of the 1930s and 1940s printed: a 10 × 10 sea for each player, rows A to J and columns 1 to 10, and the fleet of nine ships the University of Waterloo's Elliott Avedon Museum gives (a battleship of 4, two cruisers of 3, four destroyers of 2 and two submarines of 1), laid straight and never touching, not even at a corner. A salvo is one shot for each ship afloat when the round began, so the second player fires the round out even after losing its last ship, and both fleets sunk in one round is a draw (without that, the first to fire won three games in four between Scribes). Finish the round can be turned off under Options, for the stricter game where each salvo counts the ships afloat as it begins and the first to sink the whole fleet wins. Each shot is answered at once and a hit names the ship it struck, which some players did not tell; you set out your fleet by drawing arrangements rather than square by square. The Scribe at Fair and Sharp finishes a ship it has hit before hunting again, since each ship sunk is a shot fewer for you.
- **Poker** is draw poker as the American Hoyle of 1875 and R. F. Foster's *Practical Poker* (1905) give it: a 52-card pack, five cards each, a round of betting, one draw and a second round, the hands from a straight flush down to the highest card, the ace high or low in a straight, no wild cards. The limits are the hall's: everyone antes 1 each deal, bets and raises are 2 before the draw and 4 after with three raises a round, a draw of at most three cards, and 50 chips each for twelve deals (or twenty-four). Two can be changed under Options: Draw up to five (the older rule; if the pack runs out, the cards already thrown are shuffled to make more), and Bets of 5 and 10. A player who cannot cover a bet calls with what is left and plays for the main pot only; side pots go to the best hand among those who put that much in. Jackpots (opening only on a pair of jacks or better) are not played.
- **Kalah:** sow anticlockwise past your own store but never the Scribe's; a last seed in your store moves again, and one in your own empty pit captures the pit opposite (if it holds seeds). When a side is empty, the other side keeps its seeds.
- **Kriegspiel:** the Chess Variant Pages' rules: a move refused is answered "No" (heard by both, the move tried by neither), a capture announced by its square only, a check by its line (file, rank, the long or the short diagonal through the king's square, or a knight), and "Any?" answered for the player to move every turn, without the duty to try a pawn capture. Promotion is always to a queen and not announced; no draw by repetition. The Scribe plays blind too, from its own pieces and the announcements.
- **Pig:** one die, and a one loses the turn's points. The race to 50 is the hall's; two-dice versions are left out.
- **Four in a Row:** a wooden stand with chutes and balls, drawn for the hall, and not the modern plastic product. The Captain Cook story is on the placard as a story.
- **Shut the Box:** three rounds each and scoring by adding the open tiles are the hall's choices; some read the open tiles off as one number. One die may be thrown once 7 and everything above it is shut.
- **Hex:** red (you) joins the near and far edges, blue the sides, and you always move first. The swap rule is off by default, so the first move's advantage is yours; turn it on above the board and the Scribe may take your first stone, reflected across the board into blue, after which you move again.
- **Gin Rummy:** Wikipedia's standard game: ten cards each, the upcard offered first to the non-dealer, a draw and a discard each turn (not the card just taken from the pile), a knock at 10 or less, gin with none. The defender lays off on the knocker's melds (found for you, and never on a gin). The knocker scores the difference; gin scores 25 more; an undercut scores the difference and 25. A hand with two cards left in the stock is void. To 100 (or 50), with 100 for the game and 25 for each hand won.
- **Contract Bridge:** the laws as Wikipedia gives them: the auction with doubles and redoubles, the declarer as the first of the side to name the strain, the dummy laid down after the opening lead, and contract scoring with vulnerability, overtricks, undertricks, the insult, slams and honours. When your side wins the contract you play both your hand and North's. Chicago is the default (four deals, vulnerability by deal, 300 or 500 for a game and 50 for a part score); a rubber is the best of three games, with 700 or 500. A deal passed out is dealt again.
- **Spades:** after Wikipedia and pagat.com: partnerships, bids of nil to thirteen, spades not led until broken, 10 a trick bid, 1 a bag and 100 off at ten bags, nil 100 either way (the nil bidder's tricks count as bags, not towards the partner's bid), and the game to 500 (or 250) or down to −200. Blind nil is left out.

## Wing VI: Games of the World

Games from the Pacific, Africa, Asia, the Great Plains, the Maya lands, Brazil and the Andes that the long road of the earlier wings passes by, grouped by where they are played rather than by date.

```mermaid
mindmap
  root((Wing VI))
    East Asia
      Shogi
      Gomoku
      Sugoroku
      Hanafuda
      Karuta
      Ma Diao
      Tien Gow
      Sic Bo
      Jungle
      Yut Nori
      Janggi
    South and Southeast Asia
      Ganjifa
      Makruk
      Bagh-chal
      Sixteen Soldiers
      Sungka
    Pacific
      Mū tōrere
      Kōnane
    Africa
      Fanorona
      Bao
      Morabaraba
      Dara
    North Africa
      Seega
      Tâb
    Sápmi
      Dablot Prejjesne
      Sáhkku
    Iran and the Caucasus
      Nard
    Central Asia
      Toguz Korgool
    The Great Plains
      Zohn Ahl
    The Maya lands
      Puluc
    The Andes
      Liar's Dice
    Latin America
      Truco
      Teen Patti
      Dou Dizhu
      Generala
    Brazil
      Adugo
    Java
      Surakarta
```

| Exhibit | Date | Rules | In the Archives |
| --- | --- | --- | --- |
| Mū tōrere | first described in 1917 (Elsdon Best) | Accounts differ | Playable |
| Shogi | oldest pieces c. 1058 CE (Kōfuku-ji) | Unbroken tradition | Playable, with drops |
| Gomoku | named renju in 1899 | Still played | Playable on 15 × 15: freestyle, or renju with its forbidden moves |
| Sugoroku (the Tōkaidō) | by c. 1700 CE | Still played | Playable: two to four, fifty-three stations from Edo to Kyoto |
| Hanafuda (koi-koi) | by 1816 (Edo period; hana-awase banned that year) | Still played | Playable: koi-koi, with the cards painted after the traditional designs |
| Karuta | competitions since 1904 | Still played | Playable: ten or twenty-five cards each of the Hyakunin Isshu, against the clock and the Scribe |
| Ganjifa | 16th century CE (Mughal India) | Partly reconstructed (Chatto, Wilkins, McLeod) | Playable: three players with the 96-card Mughal pack, by day or by night |
| Ma Diao | by c. 1600 CE (late Ming) | Partly reconstructed (Andrew Lo, after Pan Zhiheng and Feng Menglong) | Playable: a banker against three, eight tricks, with money cards drawn in our own style |
| Sic Bo | traditional; no date we could find | Still played | Playable: Big and Small, numbers, pairs, triples and totals, over twelve throws |
| Tien Gow (Chinese dominoes) | rules written c. 1610 CE (Pan Zhiheng) | Still played | Playable: four players, 32 tiles, tricks of one to four tiles, four or eight hands |
| Jungle (dou shou qi) | 20th century | Still played | Playable on the 7 × 9 board with two rivers |
| Puluc (bul) | recorded in 1906 (Sapper) | Recorded by Sapper, Culin and Bell; Verbeeck (1998) | Playable: five stones a side on a road of nine spaces, with prisoners carried home in towers |
| Liar's Dice (Dudo) | traditional | Still played | Playable: three to six players, five dice each under a cup, ones wild, calza optional |
| Truco | traditional | Still played | Playable: the Argentine game for two, without flor, to 15 or 30 |
| Generala | traditional | Still played | Playable: two to four players, five dice, ten boxes, with an optional Double Generala |
| Adugo (jaguar and dogs) | traditional | Still played | Playable as either side: one jaguar against fourteen dogs, on the alquerque square with the den; or komikan, a puma against twelve |
| Zohn Ahl | recorded in the 1890s (Culin) | Recorded by Culin (1898, 1907) | Playable: two awls round forty stones, with eight or sixteen counters |
| Teen Patti | traditional | Still played | Playable: two to six, ten or twenty deals |
| Carrom | traditional (India); laws of 1988 | Still played | Playable: two sides, one board or to 25 |
| Dou Dizhu | 20th century CE | Still played | Playable: three seats, four or eight deals |
| Makruk | traditional | Still played | Playable, with the counting rules kept for you |
| Bagh-chal | traditional | Still played | Playable as either side |
| Kōnane | by 1778–79 (Cook's expedition) | Still played | Playable on an 8 × 8 papamū |
| Sixteen Soldiers (sholo guti) | recorded in 1909 (Parker, Ceylon) | Still played | Playable: sixteen each on the square and two triangles |
| Sungka | traditional | Still played | Playable: one round, or rounds with burnt holes |
| Surakarta | first published in 1970 (France) | Survive in print | Playable: twelve a side on the board of eight loops |
| Yut Nori | traditional | Still played | Playable, with shortcuts, stacking and extra throws; for two, or four in two teams |
| Janggi | traditional | Still played | Playable, with passing and bikjang decided on points |
| Fanorona | traditional | Still played | Playable (fanoron-tsivy, 5 × 9) |
| Bao | in verse by the 1820s | Still played | Playable (Bao la Kujifunza, the learners' game) |
| Morabaraba | traditional | Still played | Playable: twelve cows each, on the board with diagonals |
| Dara | traditional | Still played | Playable: twelve each on five rows of six, threes to take |
| Seega | recorded in the 1820s (Lane, 1836) | Survive in writing | Playable on the five-cup board |
| Tâb | recorded in the 1820s (Lane, 1836) | Survive in writing | Playable on four rows of nine, without stacking |
| Nard (long nardy) | traditional | Still played | Playable on a tables board |
| Dablot Prejjesne | recorded in 1921 (Keyland) | Survive in print; revived since 2018 | Playable: thirty pieces a side; take the king, or everyone |
| Sáhkku | by 1841 CE | Still played | Playable: fifteen soldiers a side, a king and three stick dice |
| Toguz Korgool | traditional | Still played (Toguz Korgool Federation, 1993) | Playable: nine holes a side, 162 stones, with the tuzdyk |

Rule choices:

- **Mū tōrere:** a man may move into the centre only from an arm next to an enemy man, the rule most often given today (without it the first player can win at once). House rule: thirty moves each is a draw; perfect play draws anyway.
- **Shogi:** drops follow the full rules (no second unpromoted pawn on a file, no dead pieces, no pawn-drop mate). Promotion is automatic whenever it is allowed, and a 150-move limit replaces the repetition rule.
- **Gomoku:** freestyle by default: five or more in a row wins. **Renju**, under Options, follows the basic rules of the Renju International Federation: black needs exactly five, and may not make an overline, a double four or a double three (its clause 9.3, about threes that can never become open fours, is followed too). The forbidden points are closed to black here; in a match, playing on one loses. The opening rules of tournaments are left out.
- **Ganjifa:** a modern reconstruction after the accounts Wikipedia gathers (Chatto 1848, Wilkins 2002, McLeod, Maudranalay): three players, 32 cards each from the 96-card Mughal pack, no trumps. Mir and wazir top every suit; the numerals run ten down to one in slaves, crowns, swords and white gold, and one down to ten in red gold, harps, bills and cloth. The holder of the mir of red gold (by day) or white gold (by night) plays it with a card of their choice, and the others throw two each to it, as the first trick. A leader holding a hukm (the highest unplayed card of a suit) must lead one; with none, the lead is drawn at random from their hand, as the player on their right draws it unseen. A player who can beat the winning card must; otherwise any card may be played. Each deal, every player pays each player with more tricks the difference; four deals. The deni lead, the akheri and the final challenge game are left out.
- **Ma Diao:** after the summaries of Andrew Lo's work on Wikipedia and The World of Playing Cards: four players with the 40 money cards, eight each and eight in the stock, counter-clockwise play, a banker who must take two tricks, and each player banking once. No need to follow suit; a card of the suit led that beats the trick is played face up, any other face down. The payments kept are the banker's minimum, three or more tricks, tricks taken with a suit's top card, the Hundred Myriads taking exactly two tricks, and all eight; the hands that end a deal at once, and the card under the stock, are left out.
- **Jungle:** modern Chinese rules. Blue moves first; animals step one square orthogonally and take equal or lower ranks; the rat takes the elephant (only from land), swims, and blocks leaps; the lion and the tiger both leap the rivers along rows and columns (some sets allow only the lion sideways). An animal in an enemy trap has no rank. Win by entering the den or taking every animal. A threefold repetition, a side with no move, or 50 moves each without a capture is a draw.
- **Zohn Ahl:** after Culin's account as Wikipedia gives it: forty stones in four tens, creeks at two opposite gaps and dry branches at the other two; four staves, none flat counting 10, one to three flat counting as many, and with the green sahe flat 1, 2, 3 or 6; 10, 6, and 1 or 3 with the sahe throw again. The two awls start at the same creek and go opposite ways; landing on your own 20th or 40th stone falls in (back to the start, a counter to the other side); landing on the other awl whips it back for a counter; going right round takes a counter. Win them all. How many counters there were is not fixed: eight or sixteen here. Two players only, not the teams the Kiowa also played in.
- **Puluc:** R. C. Bell's two-player game (1960) from Karl Sapper's account of the Kekchi (1906): a road of nine spaces between two houses, five stones a side running at each other, one throw of four maize kernels a turn (the black sides counted, none counting 5). A stone may jump others but not land on its own side; landing on an enemy stone or tower takes it, the tower turns for its owner's house, and a tower that gets home kills the enemy stones in it and frees its own. Bell also lets a player free their own stone from the middle of a tower they control; the hall frees them only when the tower gets home, unless Free your own from a tower is turned on under Options: then the part of the tower from the enemy stone on yours upward may move on by itself, leaving your stone free on the space. After 200 throws each, the side that has killed more wins (Bell gives no limit).
- **Liar's Dice:** Dudo as commonly played: five dice and a cup each; bids on how many of one face lie under all the cups together, ones wild and no opening on ones (both can be turned off: Ones are wild under Options). A raise is more of any face, or as many of a higher face; to ones, half as many rounded up; back from ones, more than twice as many. The table offers each face at the lowest raise and one above it. Dudo lifts every cup: a short bid costs the bidder a die, one that stands costs the doubter. The calza (calling the bid exact, to win a die back or lose one) is under Options, off by default. The loser starts the next round; the last with dice wins. Palifico, the special round at one die, is left out. Against the Scribe, losing your last die ends the game.
- **Sic Bo:** the odds are those Wikipedia gives for the United Kingdom; Macau pays less on most of the long shots. Odd and even, and bets on two numbers together, are left out.
- **Tien Gow:** after pagat.com and Wikipedia: 22 civil tiles (eleven kinds, two each) and 10 military; play counter-clockwise; a lead of one tile, a civil or military pair, a mixed pair (Heaven with a nine, Earth with an eight, Man with a seven, Harmony with a five, after Wikipedia), the Supreme pair (wins only when led), or three or four tiles of those families; a play beats only a higher one of the very same kind, otherwise tiles go face down; the last single trick cannot be won by a player with no tricks before it. The last trick's winner wins the hand and settles with each player against four tricks (no tricks pays 5), the banker's payments doubled and all doubled again for all eight; 2 from each for a trick won with the Supreme pair, 4 for a set of four. The doubling for how the last trick is won and the banker's growing stakes are left out; four or eight hands are our choice.
- **Belote:** the French game after pagat.com. The cards are shuffled, where French players only cut them; runs and fours are called for you; the takers win a tie; and if both sides pass the target on one deal the higher score wins. The game to 500 is the hall's.
- **Canasta:** classic canasta in its form for two, after pagat.com: fifteen cards, two drawn at a time, and two canastas to go out. One hand is the default. A game to 5,000 stops after twelve hands. Four-handed play in partnerships is left out.
- **Teen Patti:** after pagat.com, with ace, two, three as the best run. Bets are the least or the most allowed. The purse of 100 chips, the pot limit of 120 and the show when a purse runs out are the hall's.
- **Dou Dizhu:** the three-player game after pagat.com. The landlord's three cards are shown to all. The four-player game with two packs is left out.
- **Truco:** Argentine truco for two, after pagat.com, without flor. Real envido may be called once. Both hands are laid down at the end of every deal, where a real table shows only the winner's envido. Four and six play it in partnerships, with signals, which are left out.
- **Generala:** after Wikipedia: five dice, three throws a turn, ten boxes; Escalera 20, Full 30, Poker 40, Generala 50, 5 more for an Escalera, Full or Poker made at the first throw, and a Generala at the first throw winning at once while the Generala box is open. Only 1-2-3-4-5 and 2-3-4-5-6 are straights; five alike may also go in Full or Poker. The Double Generala (100, once a Generala is scored) is an option.
- **Dara:** after Wikipedia and the Ludii game database: five rows of six, twelve pieces each, placed one at a time, then moved one step along a row or column. A move that makes exactly three in a row takes one enemy piece not in a three (any, if all are); two rows at once still take one. No placing or move may make four in a row. Rows of three made while placing take nothing; the rule of Niger that forbids them is under Options (off). A player down to two pieces loses. House rules: a player with no move loses, and sixty moves each without a capture is a draw.
- **Adugo:** after Wikipedia, Ludii and the Brazilian school rules of the jogo da onça: the alquerque square of 5 × 5 points and the triangular den, joined by the lines that run on from the square, 31 points in all. The jaguar starts in the middle, the fourteen dogs on the half away from the den, and the jaguar moves first. The jaguar may go on jumping after a capture and may stop when it likes; capturing is never compulsory. Five dogs taken wins for the jaguar; a jaguar with no move loses. You choose your side under Options. House rule: a hundred moves each without a result is a draw. A chain of jumps is chosen by where it ends; of two chains ending on the same point, the table offers the one that takes more.
- **Toguz Korgool:** the Toguz Korgool Federation's rules as Wikipedia gives them: nine holes of nine stones each; sowing anticlockwise from the hole emptied (a single stone moves on); an even number made on the other side is taken; a last stone making three on the other side makes a tuzdyk, one each, never in the other side's ninth hole nor in the hole numbered as the other's tuzdyk, and stones sown into it go to its owner. The game ends when the player to move has nothing to sow, the stones left going to the side they lie on, or as soon as a kazan holds more than 81.
- **Sixteen Soldiers:** after Wikipedia (Parker, 1909; the Bangla Academy): the alquerque square with a triangle on two opposite sides, 37 points, the triangles' lines running on from the square's; sixteen soldiers each, set on the two rows of the square nearest their player and that player's triangle, the middle row empty; moves along a line in any direction; jumps that may go on and may stop, never compulsory; all taken to win. House rules: a player with no move loses, and sixty moves each without a take is a draw.
- **Sungka:** after Wikipedia: seven holes a side and seven shells in each; clockwise sowing through one's own store and past the other's; a last shell in one's own store moves again, in a hole that held shells sows on, in an empty hole of one's own takes the hole opposite with it; a side with no shells ends the round, the rest going to their own side. Match play (Options) refills the holes from the store, seven to a hole from the left, burning those that cannot be filled, until a player cannot fill one (or twelve rounds). Both players open at once and whoever finishes first moves next, as Mancala World gives it. Our choices: each chooses a hole unseen (in person, Mancala World notes, one may start a moment late to answer the other), the two scoops are sown a shell each in turn, a dead heat goes by a toss, a last shell in the store ends the opening sowing without another move, and every round opens the same way.
- **Makruk:** Thai rules: no castling, no double pawn step, promotion on the sixth rank to a met, stalemate drawn. The counts: once no unpromoted pawn is left, mate must come within 64 moves; once a side has only its khun, the other must mate within a limit set by its pieces (8 with two rueas, 16 with one, 22 with two khons, 32 with two horses, 44 with one khon, otherwise 64), counted from the number of pieces on the board.
- **Kōnane:** black lifts a stone from the centre or a corner, white lifts one beside the gap, and from then on every move is a capture. Multiple jumps run in a straight line and may stop anywhere. The first player who cannot capture loses.
- **Surakarta:** the rules as published in 1970: a step to any of the eight neighbouring points, or a capture that runs along a circuit, round at least one corner loop, over empty points only (a point may be passed twice; that the capturing piece's own starting point counts as empty is our reading, as the sources do not say), to an enemy piece. Capturing is never forced. Take all twelve to win. The traditional end by agreement, when play stalls, is here forty moves each without a capture, and more pieces wins (house rule).
- **Yut Nori:** a piece that starts its move on a corner or the centre takes the shortcut; your own pieces stack and move together; a yut, a mo or a capture earns another throw. Each throw is moved at once rather than saved up, and there is no back-do. Four can play in two teams, red against blue; as in Korea, each team shares its four pieces.
- **Janggi:** the inner-elephant setup for both sides (horse, elephant, elephant, horse). Pieces move as in Korea, cannons included; you may pass unless in check. If the generals face each other on an open file (bikjang) and the next player does not block it, or both sides pass in a row, or after two hundred moves each, the game is decided on points: chariot 13, cannon 7, horse 5, elephant 3, guard 3, soldier 2, and 1.5 to Han. Repetition is not policed.
- **Fanorona:** captures by approach or withdrawal take the whole unbroken line. You choose a capture by clicking the first enemy stone it would take, which also settles approach against withdrawal. A capture chain may not revisit a point or repeat a direction, and the **Stop** button ends it early. House rule: twenty moves each without a capture is a draw.
- **Bao la Kujifunza:** every pit starts with two seeds and the house is an ordinary pit. A move sows a pit of two or more seeds either way round your own sixteen pits. If you can capture you must: a last seed landing in an occupied pit of your inner row takes the Scribe's seeds opposite, which are sown from an end of your row (the nearer end for a capture in the two pits at either end, otherwise the end that keeps your direction). Landing in any other occupied pit picks it up and sows on; a turn ends in an empty pit. A turn that cannot capture must start from the inner row if it can, and never captures. An empty inner row, or no move, loses. House rule: after a hundred moves each, the side with more seeds wins.
- **Bagh-chal:** four tigers on the corners against twenty goats placed one a turn, goats first; goats move only once all are down. A tiger takes one goat a turn by jumping it along a line; capture is never compulsory. Tigers win with five goats, goats by leaving the tigers no move. Once all goats are placed no position may repeat. A side with no move loses; a hundred moves each without a result is a draw (house rule). You choose your side.
- **Seega:** Lane's five-cup board: twelve pieces each, placed two at a time, never on the centre; the first move must enter the centre. A piece trapped between the mover and another enemy piece along a row or column is taken (several at once if so), moving between two enemies is safe, and a player who has captured keeps moving while another capture is open. A player whose move leaves the other side no move must lift one of their own pieces to open a way, as Lane describes for the opening. Taking every enemy piece wins; twenty moves each without a capture end the game in favour of the larger side (house rule).
- **Sugoroku:** the road and its fifty-three stations are historical, and so are the barriers, ferries and river. Which of them help and hinder, and how, is the hall's choice, as every printed sheet had its own. The pictures were drawn for the hall; no old sheet is copied.
- **Hanafuda (koi-koi):** eight cards each and eight face up; match by month, then turn up the pile's top card and match again (two matches, you choose; three, you take all four). Yaku: five brights 10, four 8 (with the rain man 7), three without him 5; moon and sake, cherry and sake 5 each; boar, deer and butterflies 5; red poem ribbons 5, blue ribbons 5; five animals, five ribbons or ten chaff 1 plus 1 for each beyond. After a new yaku, stop or call koi-koi; if the other side then stops first it scores double. 7 or more doubles. No yaku with the hands empty: the dealer scores 1. Four of a month or four pairs dealt to a hand scores 6; on the table, a redeal. The sake cup counts only as an animal.
- **Karuta:** the regulations of the All Japan Karuta Association for taking, faults, sending and what cancels out, with a fault counted once for each poem. The poem comes up on the screen a syllable at a time, at about the pace of a reader; there is no voice yet. Ours are the match of ten, with ten poems read whose cards are not on the mat; the unhurried match; the Not on the mat button; both sides' cards facing you; two long rows a side on a wide screen, or one for the match of ten, where the regulations have three; and touches within 40 thousandths of a second counted as together. Two people can play online, each hearing the poem on their own device; a card nobody takes is then read again later, which is ours too. It is not offered for two at one screen. The unhurried match is unhurried only against the Scribe. The kana are in the historical spelling, with the voicing marks that competition cards leave out. The English line for each poem was written for the hall.
- **Nard:** long nard after bkgm.com and Wikipedia: all fifteen on the head, counterclockwise for both, no hitting, one checker off the head a turn (two on a first throw of 3-3, 4-4 or 6-6), no six-point wall unless an enemy checker is already past it, both dice used where possible (the larger if only one), bearing off as in backgammon. A win before the loser bears off any checker is a mars.
- **Dablot Prejjesne:** Keyland's board and set from Frostviken: thirty squares with both diagonals, 72 points, twenty-eight soldiers, a prince and a king a side. No piece may take one above its own rank, and nobody is promoted. Three goals: take the king (an agreement Wiklund noted in 1892, and the default, for a board of 41 points, and the default here, since the long game is often drawn), take everyone, or take everyone with taking a choice, as Keyland has it. Fifty moves each without a capture is our rule. Keyland's single combat between two last pieces is left out.
- **Sáhkku:** one version of many, from Alan Borvo (2001). Throwing three X's to begin is left out. That a die must be used if it can be, and the end after 120 throws each, are ours. Sleeping soldiers are laid on their sides here so that they are easy to tell.
- **Tâb:** four rows of nine. Four palm sticks: 1 (a tâb), 2, 3, 4, or 6 for no white face; a tâb, 4 or 6 throws again. A piece needs a tâb to start. Pieces run along their own row, back along the next, out along the third, then round the two middle rows; once in its life a piece may go through the enemy's home row instead, and it cannot move there while its owner has pieces at home. Landing on an enemy piece takes it; you may not land on your own. Each throw is moved at once, and Lane's stacking is left out. Taking every enemy piece wins; after 150 throws each the side with more pieces wins (house rule).
- **Morabaraba:** Mind Sports South Africa's rules on the board with diagonals: twelve cows each, mills along any line including the diagonals, flying at three, and a draw when both sides have three and no cow is shot in ten moves each. The rule that a broken mill cannot be remade at once is left out, and a mill always shoots.

## Wing VII: Games of Reason (c. 1813–1969 CE)

Puzzles and games that mathematicians made, solved or named. They have no dice and nothing hidden; the games for two have a theory that says who wins, and the Scribe plays it.

```mermaid
mindmap
  root((Wing VII))
    Puzzles for one
      Tangram
      The Icosian Game
      The Fifteen Puzzle
      The Tower of Hanoi
    Games for two
      Noughts and Crosses
      Nim
      Kayles
      Bulls and Cows
      Sprouts
      Sim
```

| Exhibit | Date | Rules | In the Archives |
| --- | --- | --- | --- |
| Tangram | by 1813 CE | Still played | Playable: eight figures, five of them convex |
| The Icosian Game | 1857 CE (Hamilton) | Rules survive in print | Playable: the Scribe lays five pegs, or start anywhere |
| Noughts and Crosses | 1858 CE (*Notes and Queries*); rows of three are Roman | Still played | Playable: fill the grid, or three men's morris |
| The Fifteen Puzzle | 1880 CE | Still sold | Playable: a full or a light scramble, solvable every time |
| The Tower of Hanoi | 1883 CE | Still sold | Playable with three to eight discs, against the fewest moves |
| Nim | named 1901 CE (Bouton) | Still played | Playable: Bouton's heaps, Marienbad's rows or four larger heaps, normal or misère |
| Kayles | 1907 CE (Dudeney) | Rules survive in print | Playable: Dudeney's row of thirteen with the second down, a full row, or ten |
| Bulls and Cows | traditional | Still played | Playable: secret numbers of four digits, or three |
| Sprouts | 1967 CE (Conway and Paterson) | Still played | Playable from two to five spots |
| Sim | 1969 CE (Simmons) | Still played | Playable: six dots and fifteen lines in red and blue |

Rule choices:

- **Tangram:** the figures are the hall's: the square, the triangle, the rectangle, the parallelogram and the trapezoid (five of the thirteen convex figures of 1942), a house, a boat and a tower. Pieces are laid at one of eight turns of 45°, where a corner meets a corner of the figure or of a piece already down; any way of filling the figure counts.
- **The Icosian Game:** in Hamilton's game for two one player lays five pegs and the other finishes; here the Scribe is the first player. Taking a peg back is the hall's.
- **Noughts and Crosses:** crosses, the visitor, always go first. Three men's morris is played with Murray's slide to a neighbouring point; the commoner modern rule lets a mark move to any empty point. The draw after forty turns is the hall's. Solving that game shows the first player can force a win from the centre; the hall leaves the centre open to the first mark all the same.
- **The Fifteen Puzzle:** the blocks are dealt by shuffling and keeping only an arrangement that can be solved; the light scramble is 24 random slides from the finished order. There is no score but the count of slides.
- **The Tower of Hanoi:** the tower starts on the left-hand peg and is finished on the right-hand one, as Lucas's box asks. Five discs by default; eight, as sold in 1883, is a choice.
- **Nim:** Bouton's three heaps of 3, 4 and 5 are the hall's choice (Bouton gives no fixed start), as are the four heaps of 5, 7, 9 and 11; the rows of 1, 3, 5 and 7 are the film's. The misère switch is Bouton's own variant.
- **Kayles:** Dudeney's own set-up, the second pin down, is the default; the full row and the row of ten are the hall's.
- **Bulls and Cows:** both sides have a number, and take the same number of guesses, so a round is always finished. A number may begin with 0.
- **Sprouts:** lines are chosen, not drawn freehand. The hall works out every line that makes a difference to the game (which spots it joins, and which it shuts away from which) and offers one drawing of each; now and then, on a crowded sheet, it cannot find room to draw one of them, and leaves it out, but it never ends a game while a line could still be drawn. After each move the drawing shifts a little to leave room.
- **Sim:** red, the visitor, draws first, so against the Scribe at Sharp the visitor cannot win; at a friend's table the second player has the edge.

## Not yet playable

| Exhibit | Why it stays on display |
| --- | --- |
| Başur Höyük pieces | No board survives, and no rules. |
| Petteia | Only partial or competing reconstructions. |
| Hare and Hounds (not yet an exhibit) | Sources disagree on the lines of its eleven-point board. |

See the [roadmap](roadmap.md).
