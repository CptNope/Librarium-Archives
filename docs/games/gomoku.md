<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Gomoku

**Wing VI · Games of the World** · named renju in 1899 · Japan

[← Shogi](shogi.md) · [All games](README.md) · [Sugoroku →](sugoroku.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Alignment, connection and blocking](README.md#alignment-connection-and-blocking) |
| Exhibit id | `gomoku`: `[librarium_archives start="gomoku"]` |
| Rules | **Freestyle** · Renju |

## At a glance

```mermaid
mindmap
  root(("Gomoku"))
    f0["Board"]
      v0["15 × 15, or a Go board"]
    f1["Renju"]
      v1["Named by Kuroiwa Ruikō, 1899"]
    f2["Solved"]
      v2["A first-player win (Allis, 1994)"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Board | 15 × 15, or a Go board |
| Renju | Named by Kuroiwa Ruikō, 1899 |
| Solved | A first-player win (Allis, 1994) |

## The placard

Gomoku narabe, "five pieces in a row", is played with the stones and board of Go: whoever first sets five stones in an unbroken line wins. Games of getting five in a row are played across East Asia, as wuziqi in China, omok in Korea and caro in Vietnam.

On 6 December 1899 the Japanese journalist Kuroiwa Ruikō gave the serious game the name renju, "connected pearls", in his newspaper Yorozu Chōhō. Renju later put restrictions on black, the first player, and with good reason: in 1994 Victor Allis showed by computer that in freestyle gomoku on a 15 × 15 board, black can always win. Both games are played at this table: choose Renju under Options.

## A turn

```mermaid
flowchart TD
    S(["Your turn: black"]) --> P["Place a stone on an empty point"]
    P --> C{"Five or more in an unbroken line?"}
    C -->|yes| W(["You win"])
    C -->|no| F{"Board full?"}
    F -->|yes| D(["Drawn"])
    F -->|no| N["White places a stone"] --> S
```

## The rules as played here

1. You play black and move first. Place one stone on any empty point, where the lines cross.
2. Make an unbroken line of five or more of your stones, across, up and down, or diagonally, and you win.
3. Stones never move and are never taken. If the board fills with no line of five, the game is drawn.
4. For the serious game, choose Renju under Options: black, who goes first, then has some forbidden moves.

**Source:** Freestyle gomoku on a 15 × 15 board: five or more in a row wins, with none of the restrictions renju places on black.

### Rule choices

- **Gomoku:** freestyle by default: five or more in a row wins. **Renju**, under Options, follows the basic rules of the Renju International Federation: black needs exactly five, and may not make an overline, a double four or a double three (its clause 9.3, about threes that can never become open fours, is followed too). The forbidden points are closed to black here; in a match, playing on one loses. The opening rules of tournaments are left out.

### Rules

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Freestyle | the default |
| Renju |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/gomoku-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/gomoku-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| every game | 58–22 | 20, and 80 from varied openings |

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** renju's forbidden moves **Source:** Renju International Federation, *The International Rules of Renju*

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/gomoku.js`](../../src/rules/gomoku.js) |
| Table presenter | [`src/hall/table-gomoku.js`](../../src/hall/table-gomoku.js) |
| 3D model | [`src/hall/build-new-tables.js`](../../src/hall/build-new-tables.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
