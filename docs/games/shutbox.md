<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Shut the Box

**Wing V · The Modern Board Game** · by 1958 CE · The Channel Islands and England · pub game

[← Four in a Row](fourrow.md) · [All games](README.md) · [Mū tōrere →](mutorere.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Dice games](README.md#dice-games) |
| Exhibit id | `shutbox`: `[librarium_archives start="shutbox"]` |
| Tiles | **1 to 9** · 1 to 12 |

## At a glance

```mermaid
mindmap
  root(("Shut the Box"))
    f0["Players"]
      v0["Any number, in turn"]
    f1["Pieces"]
      v1["Nine tiles (or twelve), two dice"]
    f2["Score"]
      v2["The tiles left open; lowest wins"]
    f3["Best"]
      v3["Shut the box: nothing"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Any number, in turn |
| Pieces | Nine tiles (or twelve), two dice |
| Score | The tiles left open; lowest wins |
| Best | Shut the box: nothing |

## The placard

Nine numbered tiles in a wooden box, and two dice. Throw, shut tiles that add up to the throw, and go on until nothing fits. Whatever is left standing counts against you, and to shut all nine is to shut the box.

You will often read that Norman sailors played it in the 12th century, or two hundred years ago. Nobody has shown a document for either. What is on record is much later: Timothy Finn's Pub Games of England has a Mr "Chalky" Towbridge bringing it from the Channel Islands in 1958, and the Brewing Review of 1967 tells of it in Manchester pubs.

There is more to it than luck. A 9 can be shut as the 9 itself, or as 4 and 5, or 1, 2 and 6, and shutting the high tiles first is nearly always right, since the low ones are easier to use later.

## A turn

```mermaid
flowchart TD
    S(["All the tiles open"]) --> T["Throw two dice (or one, once 7 and up are shut)"]
    T --> C{"Do open tiles add up to the throw?"}
    C -->|yes| H["Shut them"] --> A{"Every tile shut?"}
    A -->|no| T
    A -->|yes| B(["You have shut the box: score nothing"]) --> N
    C -->|no| P["Score the tiles still open"] --> N["Open the box for the other player"]
    N --> R{"Three rounds each?"}
    R -->|yes| E(["The lowest total wins"])
```

## The rules as played here

1. The box holds a row of tiles, 1 to 9, all standing open. On your turn throw the two dice and shut open tiles that add up to the throw: on a 9 you could shut the 9, or 4 and 5, or 1, 2 and 6.
2. Keep throwing and shutting. Once 7, 8 and 9 are all shut you may throw one die instead of two.
3. When no open tiles add up to your throw, your turn ends, and the tiles still open are added up as your score. Then the box is opened again for the other player.
4. Shut every tile and you have shut the box, and score nothing. After three rounds each, the lowest total wins.
5. The box of 1 to 12 (under Options) is the same game with three more tiles; there, one die may be thrown once 7 to 12 are shut.

**Source:** Shut the Box as James Masters gives it in the Online Guide to Traditional Games and as the pub game is commonly played. Three rounds, and scoring by adding the open tiles (some read them off as one number), are the hall's choices.

### Rule choices

- **Shut the Box:** three rounds each and scoring by adding the open tiles are the hall's choices; some read the open tiles off as one number. One die may be thrown once 7 and everything above it is shut.

### Tiles

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| 1 to 9 | the default |
| 1 to 12 |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/shutbox-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/shutbox-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

At Sharp the Scribe knows the exact score to expect from every set of open tiles (11.0 on average from a full box of nine, played perfectly) and shuts whatever leaves the least; it chooses between one die and two the same way. Fair shuts the set with the highest tile, which is nearly as good. Gentle shuts any set that fits.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** Finn, *Pub Games of England*: brought from the Channel Islands by "Chalky" Towbridge in 1958; the *Brewing Review*, 1967, on Manchester pubs; no evidence for the 12th century **Source:** Wikipedia, Shut the box; James Masters, Online Guide to Traditional Games

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/classics.js`](../../src/rules/classics.js) |
| Table presenter | [`src/hall/table-classics.js`](../../src/hall/table-classics.js) |
| 3D model | [`src/hall/build-classics.js`](../../src/hall/build-classics.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
