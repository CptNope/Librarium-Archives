<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Generala

**Wing VI · Games of the World** · traditional · Latin America · poker dice

[← Liar's Dice](dudo.md) · [All games](README.md) · [Adugo →](adugo.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 2, 3 or 4 players |
| Rules | Still played |
| How we know them | Still played |
| Family | [Dice games](README.md#dice-games) |
| Exhibit id | `generala`: `[librarium_archives start="generala"]` |
| Card | **Ten boxes** · With a Double Generala |

## At a glance

```mermaid
mindmap
  root(("Generala"))
    f0["Dice"]
      v0["Five, three throws a turn"]
    f1["Card"]
      v1["Ten boxes, each filled once"]
    f2["Best"]
      v2["Generala, five alike: 50"]
    f3["Servida"]
      v3["Five alike at the first throw wins"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Dice | Five, three throws a turn |
| Card | Ten boxes, each filled once |
| Best | Generala, five alike: 50 |
| Servida | Five alike at the first throw wins |

## The placard

Generala is played with five dice, a leather cup and a score card, wherever Spanish and Portuguese are spoken in the Americas, and it is especially loved in Argentina, Uruguay and Paraguay. Each player in turn throws up to three times, keeping what they like between throws, and must fill one box of the card: a number, a straight (escalera), a full house, four of a kind (poker), or five of a kind, the generala itself. Five alike on the first throw, a generala servida, wins the game outright.

Its hands come from poker dice, the old European game of throwing for poker hands, and no one knows when or where the card of boxes was added. In Bolivia a game built on it, cacho, has tournaments of its own. In English it has a cousin, Yacht, recorded in a book of games in 1938, and Yacht in turn became Yahtzee, sold by Edwin S. Lowe from 1956 after a Canadian couple who played it on their yacht asked him to make gift sets of it.

> The dice, tray and card are made for the hall. The table plays Generala as it is commonly played, with Escalera as 1-2-3-4-5 or 2-3-4-5-6 only and the bonus of 5 for a hand made on the first throw; the Double Generala is under Options.

## A turn

```mermaid
flowchart TD
    S(["Your turn: throw all five dice"]) --> V{"Five alike at the first throw, Generala box open?"}
    V -->|yes| W(["Generala servida: you win at once"])
    V -->|no| K{"Throw again? (up to three throws)"}
    K -->|"yes: keep any dice"| T["Throw the rest"] --> K
    K -->|no| F["Fill one empty box, or cross one out"] --> N{"Every box filled?"}
    N -->|no| S
    N -->|yes| E(["The highest total wins"])
```

Seats: You, West, North, East.

## The rules as played here

1. Five dice and a card of boxes: Ones to Sixes, Escalera (a straight), Full (a full house), Poker (four of a kind) and Generala (five of a kind). Each turn you throw up to three times and fill one box.
2. Throw all five; then keep any dice you like (click them) and throw the rest again, up to twice more. Stop when you like and choose a box. A box can be filled once, and the same throw may go in any box it fits.
3. Ones to Sixes score the dice of that face: three fours in Fours are 12. Escalera, 1-2-3-4-5 or 2-3-4-5-6, scores 20; Full, three of one face and two of another, 30; Poker, four of a kind, 40; Generala, all five alike, 50. An Escalera, Full or Poker made on the turn's first throw (servida) scores 5 more.
4. A Generala on the first throw of a turn (Generala servida) wins the game at once, while your Generala box is open.
5. When nothing fits, or nothing fits well, cross out a box: it scores 0 and is filled. When every box is filled, the highest total wins.
6. With a Double Generala (under Options), a second Generala, once the first is scored, goes in a box of its own for 100.

**Source:** Generala as Wikipedia gives it, with the scores and the bonus of 5 for a hand made on the first throw that are the common rule; Escalera is 1-2-3-4-5 or 2-3-4-5-6 only (the straights that wrap round, or use a one as a two, are left out). Five alike may also go in Full or Poker, and a Generala servida wins only while the Generala box is open. The Double Generala, for 100, is an option.

### Rule choices

- **Generala:** after Wikipedia: five dice, three throws a turn, ten boxes; Escalera 20, Full 30, Poker 40, Generala 50, 5 more for an Escalera, Full or Poker made at the first throw, and a Generala at the first throw winning at once while the Generala box is open. Only 1-2-3-4-5 and 2-3-4-5-6 are straights; five alike may also go in Full or Poker. The Double Generala (100, once a Generala is scored) is an option.

### Card

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Ten boxes | the default |
| With a Double Generala |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Players at one screen | 2, 3 or 4, chosen under Options; each seat beyond yours goes to the Scribe or to a friend |
| Online with friends | Yes, at a table of 2, 3 or 4, with 2 or more people on their own devices; the Scribe plays any seat no person takes (see [Online play](../online.md#choosing-how-many-sit-at-the-table)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/generala-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/generala-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Games with hidden cards and tiles:** Works out exactly, over every way the dice can fall, which dice to keep and when to stop: Sharp looks across both throws to come, Fair only at the next. It fills the box that gains most over what the box is worth left open, so it crosses out Ones rather than waste a good Full. Gentle keeps its commonest face, takes the most points it can see, and now and then fills a box at random.

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 28–12 | 55–43, 2 tied | 40 and 100 games of two, seats swapped; Fair scores 134 a game to Gentle's 98, Sharp 146 to Fair's 143: the dice decide much |

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** five dice, three throws a turn, a box filled each turn; Escalera 20, Full 30, Poker 40, Generala 50; 5 more for a hand made on the first throw; a Generala on the first throw wins at once; most popular in Ibero-America **Source:** Wikipedia, Generala; playonlinedicegames.com, Generala
- **Claims:** comes from European dice poker; cacho in Bolivia is based on it; Yacht is an English cousin, recorded in 1938 (Wood and Goddard, *The Complete Book of Games*); Yahtzee sold by Edwin S. Lowe from 1956, after a Canadian couple who played it on their yacht asked him for gift sets **Source:** Wikipedia, Cacho Alalay; Wikipedia, Yacht (dice game); Wikipedia, Yahtzee

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/generala.js`](../../src/rules/generala.js) |
| Table presenter | [`src/hall/table-generala.js`](../../src/hall/table-generala.js) |
| 3D model | [`src/hall/build-generala.js`](../../src/hall/build-generala.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
