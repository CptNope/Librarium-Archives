<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Kayles

**Wing VII · Games of Reason** · 1907 CE · England · Henry Ernest Dudeney

[← Nim](nim.md) · [All games](README.md) · [Bulls and Cows →](bulls.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Rules survive in print |
| How we know them | Rules survive in print |
| Family | [Games of pure reason](README.md#games-of-pure-reason) |
| Exhibit id | `kayles`: `[librarium_archives start="kayles"]` |
| Row | **Dudeney's: 13, the second down** · A full row of 13 · A row of 10 |

## At a glance

```mermaid
mindmap
  root(("Kayles"))
    f0["Players"]
      v0["Two"]
    f1["Pins"]
      v1["Thirteen, the second down"]
    f2["Move"]
      v2["One pin, or two side by side"]
    f3["Win"]
      v3["Knock down the last pin"]
    s["Rules"]
      sv["Rules survive in print"]
```

| | |
| --- | --- |
| Players | Two |
| Pins | Thirteen, the second down |
| Move | One pin, or two side by side |
| Win | Knock down the last pin |

## The placard

Kayles, from the French quilles, was a skittles game of the fourteenth century, the parent of ninepins. In The Canterbury Puzzles (1907) Henry Ernest Dudeney imagined its players grown so skilled that they could knock down any one pin, or any two side by side, at will, and so the game became one of skill alone: whoever knocks down the last pin wins.

Dudeney set it with thirteen pins in a row and the second already down, and showed that the first player can always win, by knocking down the sixth pin or the tenth (counting the fallen pin as the second). Sam Loyd had printed the same game round a daisy of thirteen petals in 1896, in his columns with Dudeney.

Richard Guy and Cedric Smith solved the game completely in 1956 with the theory of Sprague and Grundy: every run of pins has a value, and the Scribe adds them up as in Nim.

## A turn

```mermaid
flowchart TD
    S(["A row of pins, the second already down"]) --> T["Knock down one pin, or two standing side by side"]
    T --> E{"Any pins standing?"}
    E -->|yes| O["The other player's turn"] --> T
    E -->|no| W(["Whoever knocked down the last pin wins"])
```

## The rules as played here

1. A row of kayle-pins. Take turns knocking pins down: one pin, or two that stand side by side. Pins with a gap between them cannot be taken together.
2. Whoever knocks down the last pin wins.
3. Click a pin, then the ring on it to knock it down alone, or a ring between it and a neighbour to knock down both.
4. Dudeney's row has thirteen pins with the second already down. Whoever moves first can always win it, and so can the first player at a full row; at Sharp the Scribe always finds the winning knock when there is one.

**Source:** Henry Ernest Dudeney, The Canterbury Puzzles (1907), puzzle 73, "The Game of Kayles": thirteen in a row with the second removed; one pin or two adjoining pins a turn; whoever knocks down the last wins. Sam Loyd's "daisy game" of 1896, plucking one petal or two neighbours from a daisy of thirteen, is the same game round a circle (Knuth's index of the Dudeney and Loyd columns). The full row and the row of ten are the hall's.

### Rule choices

- **Kayles:** Dudeney's own set-up, the second pin down, is the default; the full row and the row of ten are the hall's.

### Row

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Dudeney's: 13, the second down | the default |
| A full row of 13 |  |
| A row of 10 |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/kayles-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/kayles-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

At Sharp the Scribe adds up the Grundy values of the runs of pins (the theory Guy and Smith worked out in 1956) and knocks down the pin or pair that leaves zero, whenever it can. Gentle and Fair do so some of the time.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** from French *quilles*; Dudeney, *The Canterbury Puzzles*, first edition 1907, puzzle 73: thirteen pins in a row, the second down, one pin or two adjoining knocked down, "the player who knocked down the last pin was the winner"; the first player wins by the sixth or tenth pin; Loyd's daisy of thirteen petals in 1896; Guy and Smith's solution of 1956 **Source:** Dudeney's book (Project Gutenberg); Donald Knuth's index of the Dudeney–Loyd columns; Guy and Smith, "The G-values of various games" (1956)

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/kayles.js`](../../src/rules/kayles.js) |
| Table presenter | [`src/hall/table-wing-vii.js`](../../src/hall/table-wing-vii.js) |
| 3D model | [`src/hall/build-wing-vii.js`](../../src/hall/build-wing-vii.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
