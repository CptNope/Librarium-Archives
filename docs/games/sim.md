<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Sim

**Wing VII · Games of Reason** · 1969 CE · United States · Gustavus J. Simmons

[← Sprouts](sprouts.md) · [All games](README.md) · [The lectern →](README.md#the-end-of-the-hall)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Games of pure reason](README.md#games-of-pure-reason) |
| Exhibit id | `sim`: `[librarium_archives start="sim"]` |

## At a glance

```mermaid
mindmap
  root(("Sim"))
    f0["Players"]
      v0["Two"]
    f1["Board"]
      v1["Six dots, fifteen lines"]
    f2["Lose"]
      v2["Close a triangle of your own colour"]
    f3["Perfect play"]
      v3["The second player wins"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two |
| Board | Six dots, fifteen lines |
| Lose | Close a triangle of your own colour |
| Perfect play | The second player wins |

## The placard

Six dots at the corners of a hexagon, two coloured pencils, and fifteen lines to draw. Each player draws lines in their own colour, and whoever completes a triangle of their own colour loses. Gustavus J. Simmons, a mathematician at the Sandia laboratories who later became a leading cryptographer, published it in the Journal of Recreational Mathematics in 1969, and Martin Gardner made it famous in 1973.

Sim can never end in a draw. That is Ramsey's theorem at its smallest: colour every line between six points in two colours and a one-coloured triangle cannot be avoided, while five points can escape it.

Simmons could not say which player had the advantage. A computer search in 1974 found that the second player can always win, but no one has a strategy simple enough to remember; a human-sized one was published only in 2020.

## A turn

```mermaid
flowchart TD
    S(["Six dots; fifteen lines between them, none drawn"]) --> T["Draw one undrawn line in your own colour"]
    T --> C{"Does it close a triangle of your own colour?"}
    C -->|yes| L(["You lose"])
    C -->|no| O["The other player's turn"] --> T
```

## The rules as played here

1. Six dots stand at the corners of a hexagon, and fifteen lines could join them. You draw in red and go first; the Scribe draws in blue.
2. Take turns drawing one line that has not been drawn, in your own colour.
3. Whoever completes a triangle of their own colour, three of their lines joining three of the dots, loses. Triangles of mixed colours, and crossings in the middle, do not count.
4. The game can never end in a draw: with six dots a one-coloured triangle cannot be avoided. With perfect play the second player always wins, so the Scribe at Sharp cannot be beaten.

**Source:** Gustavus J. Simmons, "The game of SIM", Journal of Recreational Mathematics 2 (1969); Martin Gardner, Mathematical Games, Scientific American, February 1973. That the second player wins was found by computer search in 1974. The colours are the hall's.

### Rule choices

- **Sim:** red, the visitor, draws first, so against the Scribe at Sharp the visitor cannot win; at a friend's table the second player has the edge.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/sim-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/sim-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe has the whole game solved, worked out when the table opens: at Sharp, and at Fair near the end, it plays a winning line whenever one exists. Otherwise it avoids closing its own triangles and keeps its own open pairs few.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** Gustavus J. Simmons of the Sandia laboratories, "The game of SIM", *Journal of Recreational Mathematics* 2(2), 1969; Martin Gardner's column, *Scientific American*, February 1973; no draw (the Ramsey number R(3, 3) = 6); a second-player win found by computer in 1974; a human strategy published in 2020 **Source:** Wikipedia; the hall's own engine, which solves the game when the table opens and finds the second player winning

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/sim.js`](../../src/rules/sim.js) |
| Table presenter | [`src/hall/table-wing-vii.js`](../../src/hall/table-wing-vii.js) |
| 3D model | [`src/hall/build-wing-vii.js`](../../src/hall/build-wing-vii.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
