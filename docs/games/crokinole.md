<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Crokinole

**Wing V · The Modern Board Game** · by 1876 CE · Ontario · flicked discs

[← The Checkered Game of Life](lifegame.md) · [All games](README.md) · [Pinochle →](pinochle.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Games of touch](README.md#games-of-touch) |
| Exhibit id | `crokinole`: `[librarium_archives start="crokinole"]` |
| Length | **One round** · Four rounds · First to 100 |

## At a glance

```mermaid
mindmap
  root(("Crokinole"))
    f0["Players"]
      v0["Two, or four as partners"]
    f1["Pieces"]
      v1["Twelve discs a side, eight pegs"]
    f2["Scores"]
      v2["5, 10, 15, and 20 in the hole"]
    f3["Must"]
      v3["Hit the other side's disc, if there is one"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two, or four as partners |
| Pieces | Twelve discs a side, eight pegs |
| Scores | 5, 10, 15, and 20 in the hole |
| Must | Hit the other side's disc, if there is one |

## The placard

A round board, a dozen discs each, and a fingernail. Players flick their discs from the edge towards the middle, past eight pegs, and try to knock the other side's away. A disc that drops into the hole at the centre is worth twenty.

The oldest board known was made in Perth County, Ontario, by Eckhardt Wettlaufer, as a present for his son's fifth birthday, in 1875 or 1876. It is now at the Schneider Haus in Kitchener. He was not the first to play: other boards of the 1870s have turned up nearby, and M. B. Ross of New York patented one in 1880. Nobody knows where the game began. Its name seems to come from the French croquignole, a flick of the finger.

It stayed a farmhouse and church-hall game in Ontario for a century. Since 1999 a world championship has been held each June at Tavistock, close to where the oldest board was made.

> The board has the size and rings of a tournament board. How fast it is, and how far a shot strays, are the hall's choice.

## A turn

```mermaid
flowchart TD
    S(["Your turn: set a disc on the outer line, and flick"]) --> O{"Has the other side a disc on the board?"}
    O -->|"yes"| H{"Did you hit one?"}
    O -->|"no"| M{"Did you stop in the middle circle?"}
    H -->|"no"| X["Your disc comes off, and any of yours it struck"]
    M -->|"no"| X
    H -->|"yes"| K["Discs over the outer line are out; one in the hole is worth twenty"]
    M -->|"yes"| K
    X --> E{"All the discs played?"}
    K --> E
    E -->|"no"| N["The other side"] --> S
    E -->|"yes"| C(["Count the rings and the twenties"])
```

## The rules as played here

1. Each side has twelve discs. Take turns to flick one from the outer line, anywhere in your own quarter of the board. You go first; in later rounds the start changes sides.
2. If the other side has a disc on the board, your shot must hit one, directly or by way of another disc. If it does not, your disc comes off, and so does any other disc of yours that was struck.
3. If the other side has none, your disc must stop in the middle circle, or touching its line, or it comes off.
4. A disc that drops into the hole is worth twenty. It is taken out and counted at the end of the round. A disc that stops on the outer line, or leaves the board, is out.
5. When all the discs are played, count 15 for each disc in the middle circle, 10 in the next ring and 5 in the outer one, with 20 for each in the hole. A disc on a line counts the lower.
6. The better total wins.
7. No finger is perfectly steady: every shot, yours and the Scribe's, strays a little from its aim.

**Source:** The rules of the World Crokinole Championship, for two. The speed of the board, the bounce of the pegs and the wander of a shot are the hall's.

### Rule choices

- **Crokinole and Carrom:** the hall works each shot out as moving discs, in steps of at most five millimetres, with sizes and weights from the published laws. How quickly a board slows a disc, how much the pegs and cushions give and how far a finger strays are our choices, made so that a good shot is likely and never certain. Both are for two here; four can play them as partners. At Crokinole the rules are the World Championship's, and the length of a game is chosen. At Carrom the laws about hands, time and the umpire are left out, the hall chooses where a due is put, and a board of three hundred strokes is stopped.

### Length

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| One round | the default |
| Four rounds |  |
| First to 100 |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/crokinole-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/crokinole-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe tries shots in its head, from several places on the line and at several speeds, and plays the best of them again with a shaking finger before it chooses. Sharp tries hundreds, Gentle fourteen. Every finger shakes: Sharp's as much as yours, Fair's twice as much, and Gentle's four times.

## Sources

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/discs.js`](../../src/rules/discs.js) |
| Table presenter | [`src/hall/table-discs.js`](../../src/hall/table-discs.js) |
| 3D model | [`src/hall/build-discs.js`](../../src/hall/build-discs.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
