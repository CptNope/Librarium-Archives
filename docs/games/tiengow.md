<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Tien Gow

**Wing VI · Games of the World** · rules written c. 1610 CE · China · Heaven and Nine

[← Ma Diao](madiao.md) · [All games](README.md) · [Makruk →](makruk.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 4 players |
| Rules | Still played |
| How we know them | Still played |
| Family | [Tiles](README.md#tiles) |
| Exhibit id | `tiengow`: `[librarium_archives start="tiengow"]` |
| Game | **Four hands** · Eight hands |

## At a glance

```mermaid
mindmap
  root(("Tien Gow (Chinese dominoes)"))
    f0["Tiles"]
      v0["32 Chinese dominoes, eight each"]
    f1["Suits"]
      v1["Civil (22) and military (10)"]
    f2["Highest"]
      v2["Heaven, 6-6, and the nines"]
    f3["Win"]
      v3["Take the last trick"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Tiles | 32 Chinese dominoes, eight each |
| Suits | Civil (22) and military (10) |
| Highest | Heaven, 6-6, and the nines |
| Win | Take the last trick |

## The placard

Chinese dominoes are long, narrow tiles of ebony, thirty-two to a set, with every throw of two dice on them: eleven pairs that appear twice, the civil suit, and ten that appear once, the military. Tien Gow, "Heaven and Nine", is their great trick-taking game for four. A player leads one tile, a pair or a set of up to four; the others must play as many tiles, and beat the lead only with a higher play of the very same kind, or throw their tiles away face down. Whoever takes the last trick wins the hand.

Dominoes were first recorded in China in the 13th century, when Zhou Mi listed them among the goods peddlers sold in Hangzhou, and a legend has them set in order in 1120, under the emperor Huizong. The earliest written rules for Tien Gow are Pan Zhiheng's, of about 1610, and his game had no sets of three or four. The suits were first called Chinese and barbarian; the Qing renamed them civil and military. The same tiles are used for Pai Gow, which takes its order of the tiles from Tien Gow.

> The tiles are made for the hall in ebony with white and red pips, after the traditional sets. The table plays the heart of the game as pagat.com gives it: the sets, the rule for the last trick and the settlement against four tricks, with the banker's payments doubled; the doubling for how the last trick is won and the banker's growing stakes are left out.

## A turn

```mermaid
flowchart TD
    L(["The leader plays a tile, a pair, or a set of three or four"]) --> O["Each other player plays as many tiles"]
    O --> B{"A higher play of the very same kind?"}
    B -->|yes| U["Played face up: it now leads the trick"]
    B -->|"no, or would rather not"| D["Played face down"]
    U --> T["The best play takes the trick, one trick a tile"]
    D --> T
    T --> M{"Eight tiles each played?"}
    M -->|no| L
    M -->|yes| H(["The last trick wins the hand; every other player settles with its winner against four tricks"])
```

Seats: You, West, North, East.

## The rules as played here

1. Four players, 32 Chinese dominoes, eight tiles each. There are two suits. Civil: eleven kinds, two of each, from the highest: Heaven 6-6, Earth 1-1, Man 4-4, Harmony 1-3, Plum Flower 5-5, Long Three 3-3, Bench 2-2, Tiger's Head 5-6, Red Head Ten 4-6, Long Leg Seven 1-6, Red Mallet Six 1-5. Military, by their total: nines 3-6 and 4-5, eights 2-6 and 3-5, sevens 2-5 and 3-4, the six 2-4, fives 1-4 and 2-3, the three 1-2.
2. The banker leads first; play goes counter-clockwise: you, East, North, West. Lead one tile, or a set: a pair of the same civil kind; a military pair of the same number (two nines, eights, sevens or fives); a mixed pair of Heaven and a nine, Earth and an eight, Man and a seven, or Harmony and a five; the Supreme pair, 2-4 and 1-2; or three or four tiles of one of those four families (Heaven Heaven Nine, Heaven Nine Nine, Heaven Heaven Nine Nine, and so on).
3. Everyone else plays as many tiles. To beat the play, play a higher one of the very same kind: a higher tile of the suit led, a higher pair of the same kind, a set of three made the same way (two civil and one military, or one and two). Otherwise play any tiles face down. You need not follow suit or try to win. The Supreme pair wins when it is led and beats nothing otherwise; the first of equal plays stands.
4. The best play takes the trick, one trick for each tile in it, and leads next. If the last trick is a single tile, a player who has taken nothing before it cannot win it.
5. Whoever takes the last trick wins the hand and becomes the next banker. Every other player settles with the winner: four tricks is even; fewer, they pay the winner the difference; more, the winner pays them. A player who took nothing pays 5. Every payment to or from the banker is doubled, and if the winner took all eight, every payment is doubled again. Winning a trick with the Supreme pair collects 2 from each other player, with a set of four, 4.
6. After four hands (or eight, under Options) the highest total wins.

**Source:** Tien Gow as pagat.com and Wikipedia give it, with the tile ranks, the sets, the rule for the last trick and the settlement against four tricks from pagat. Play goes counter-clockwise as in Chinese games generally; the mixed pairs are from Wikipedia. The doubling for the way the last trick is won, the banker's growing stakes for a run of wins and the exceptions for a banker's certain first lead are left out, and the game is four or eight hands (our choice).

### Rule choices

- **Tien Gow:** after pagat.com and Wikipedia: 22 civil tiles (eleven kinds, two each) and 10 military; play counter-clockwise; a lead of one tile, a civil or military pair, a mixed pair (Heaven with a nine, Earth with an eight, Man with a seven, Harmony with a five, after Wikipedia), the Supreme pair (wins only when led), or three or four tiles of those families; a play beats only a higher one of the very same kind, otherwise tiles go face down; the last single trick cannot be won by a player with no tricks before it. The last trick's winner wins the hand and settles with each player against four tricks (no tricks pays 5), the banker's payments doubled and all doubled again for all eight; 2 from each for a trick won with the Supreme pair, 4 for a set of four. The doubling for how the last trick is won and the banker's growing stakes are left out; four or eight hands are our choice.

### Game

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Four hands | the default |
| Eight hands |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 to 4 people, on their own devices; the Scribe plays any seat left over (see [Online play](../online.md#tables-for-three-or-four)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/tiengow-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/tiengow-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Method:** Sampling the unseen cards: deals what it cannot see at random and plays each deal out, as Tarocchi's Sharp does; Poker, against hands that drew as many cards; Vingt-et-un, dealing out the banker's hand. See [the Scribe](../scribe.md).

**Games with hidden cards and tiles:** Reckons the tiles it has not seen (in the other hands, or thrown face down) and calls a play sure when nothing that could be made from them would beat it. It leads its biggest sure play, keeping a lone sure single for the last trick, and otherwise leads its weakest tile; it beats a play with its cheapest winning play when it has fewer than four tricks or the trick is the last, and throws its weakest tiles face down. Sharp deals the unseen tiles to the others forty times and plays each hand out, to choose the play that pays it most. Gentle plays at random four times in ten.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** 32 tiles, 22 civil (eleven pairs) and 10 military; their ranks; four players, eight tiles each; leads of one to four tiles, the sets of three and four only from Heaven and Nine, Earth and Eight, Man and Seven, Harmony and Five; beat only with the very same kind, or discard face down; the last trick wins the hand; the early-death rule for the last single trick; the settlement against four tricks, no tricks paying 5, the banker doubled **Source:** pagat.com, Tien Gow; Wikipedia, Tien Gow; navpil.github.io
- **Claims:** dominoes listed by Zhou Mi (1232–1298) among goods sold in Hangzhou; the legend of 1120 under Huizong (Wilkinson, 1895); Pan Zhiheng's rules of about 1610, without sets of three or four; the suits first called Chinese and barbarian, renamed under the Qing; Pai Gow takes its ranks from Tien Gow **Source:** Wikipedia, Tien Gow
- **Claims:** long and narrow, of ebony; white and red pips, every half of one or four red; Heaven, 6-6, with half its pips red **Source:** Wikipedia, Chinese dominoes

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/tiengow.js`](../../src/rules/tiengow.js) |
| Table presenter | [`src/hall/table-tiengow.js`](../../src/hall/table-tiengow.js) |
| 3D model | [`src/hall/build-tiengow.js`](../../src/hall/build-tiengow.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
