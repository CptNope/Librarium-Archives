<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Dara

**Wing VI · Games of the World** · traditional · Nigeria and Niger · the Dakarkari and the Zarma

[← Morabaraba](morabaraba.md) · [All games](README.md) · [Seega →](seega.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Alignment, connection and blocking](README.md#alignment-connection-and-blocking) |
| Exhibit id | `dara`: `[librarium_archives start="dara"]` |

## At a glance

```mermaid
mindmap
  root(("Dara"))
    f0["Board"]
      v0["Five rows of six hollows"]
    f1["Pieces"]
      v1["Twelve each: nuts and sticks"]
    f2["Take"]
      v2["Make exactly three in a row"]
    f3["Win"]
      v3["Leave the other side two pieces"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Board | Five rows of six hollows |
| Pieces | Twelve each: nuts and sticks |
| Take | Make exactly three in a row |
| Win | Leave the other side two pieces |

## The placard

Dara is a game of threes from West Africa. The Dakarkari people of northern Nigeria play it, and in Niger it is popular among the Zarma, who call it dili; in Hausa it is doki, "horse". In Niger the board is thirty hollows scooped in the sand, with doum-palm nuts for one side and short sticks for the other.

Each player places twelve pieces, then moves them one step at a time, trying to make a row of exactly three, which takes an enemy piece. Rows of four are not allowed, so a good player builds pairs that one step will close, and opens and closes the same row of three again and again.

Games like it are played across the Sahara and West Africa under many names, among them wali and the Sudanese dala, on a board of six by six. Dara is said to go back at least to the 19th century, but little has been written of its history.

> The tray of sand, the nuts and the sticks are made for the hall after the game as it is played in Niger. Rows of three made while placing take nothing here; the Niger rule that forbids them altogether is under Options.

## A turn

```mermaid
flowchart TD
    S(["Your turn"]) --> Q{"Pieces still to place?"}
    Q -->|yes| P["Place one in an empty hollow (never four in a row; a three takes nothing)"]
    Q -->|no| M["Move one a step along a row or column"]
    M --> L{"Exactly three of yours in a row now?"}
    L -->|yes| R["Take one Scribe piece not in a three"] --> G
    L -->|no| G{"Scribe down to two, or no move?"}
    P --> N
    G -->|yes| E(["You win"])
    G -->|no| N["The Scribe's turn"] --> S
```

## The rules as played here

1. The board has five rows of six hollows. You have twelve nuts and the Scribe twelve sticks. You play first.
2. First, take turns placing your pieces in empty hollows, one at a time, until all twenty-four are down. Rows of three made while placing take nothing.
3. Then take turns moving one piece a step along a row or a column (never diagonally) into an empty hollow.
4. A move that makes three of your pieces in a row, along a row or a column, takes one of the Scribe's pieces: pick any that is not itself in a row of three (if all are, any). Making two rows at once still takes only one.
5. Never more than three: no placing or move may make four or more of your pieces in a row.
6. A player who has only two pieces left, and so can never make three again, loses; so does a player with no move. After sixty moves each without a capture, the game is drawn.

**Source:** Dara as the Dakarkari of Nigeria and the Zarma of Niger play it, as Wikipedia and the Ludii game database give it: a board of five by six, twelve pieces each, threes in placing that take nothing, exactly three to take, and one piece taken for a move. The Niger rule against threes while placing is under Options. The draw after sixty moves each without a capture, and the loss for a player with no move, are our house rules.

### Rule choices

- **Dara:** after Wikipedia and the Ludii game database: five rows of six, twelve pieces each, placed one at a time, then moved one step along a row or column. A move that makes exactly three in a row takes one enemy piece not in a three (any, if all are); two rows at once still take one. No placing or move may make four in a row. Rows of three made while placing take nothing; the rule of Niger that forbids them is under Options (off). A player down to two pieces loses. House rules: a player with no move loses, and sixty moves each without a capture is a draw.

### Rules you can turn on or off

Each is a button under Options. Changing one restarts the game.

| Rule | Default |
| --- | --- |
| No threes while placing | off |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/dara-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/dara-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Method:** Shared search: negamax with alpha-beta; captures played out at the leaves; iterative deepening; time budget per level. See [the Scribe](../scribe.md).

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 30–0 | 19–11 | 30 each, seats swapped; a game is short once the pieces start to move |

**Game by game:** Pieces most of all; then threats, the empty hollows where one step would make exactly three (while placing, pairs that could become threes). Moves that make three, with each piece they could take, are tried first

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** played by the Dakarkari of Nigeria and the Zarma of Niger (*dili*), *doki* ("horse") in Hausa; in Niger thirty holes dug in the sand, doum nuts for one side and short sticks for the other; twelve pieces each, placed then moved; exactly three to take, never four; related games (wali, the Sudanese dala on six by six); said to be at least of the 19th century **Source:** Wikipedia, Dara (game); Ludii, Dara; Board and Pieces, Derrah (after Provenzo and Provenzo, *Play It Again*, 1981)

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/dara.js`](../../src/rules/dara.js) |
| Table presenter | [`src/hall/table-dara.js`](../../src/hall/table-dara.js) |
| 3D model | [`src/hall/build-dara.js`](../../src/hall/build-dara.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
