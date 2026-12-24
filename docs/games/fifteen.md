<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# The Fifteen Puzzle

**Wing VII · Games of Reason** · 1880 CE · New York State · Noyes Palmer Chapman

[← Noughts and Crosses](noughts.md) · [All games](README.md) · [The Tower of Hanoi →](hanoi.md)

| | |
| --- | --- |
| In the Archives | Playable, alone: there is no Scribe at this table |
| Rules | Still sold |
| How we know them | Still sold |
| Family | [Puzzles for one](README.md#puzzles-for-one) |
| Exhibit id | `fifteen`: `[librarium_archives start="fifteen"]` |
| Deal | **A full scramble** · A light scramble |

## At a glance

```mermaid
mindmap
  root(("Fifteen Puzzle"))
    f0["Players"]
      v0["One"]
    f1["Blocks"]
      v1["15 in a tray of 16"]
    f2["Aim"]
      v2["1 to 15 in order"]
    f3["Craze"]
      v3["January to July 1880"]
    s["Rules"]
      sv["Still sold"]
```

| | |
| --- | --- |
| Players | One |
| Blocks | 15 in a tray of 16 |
| Aim | 1 to 15 in order |
| Craze | January to July 1880 |

## The placard

Fifteen numbered blocks in a tray of sixteen squares, one left empty: slide them into order. It was made by Noyes Palmer Chapman, the postmaster of Canastota, New York, and went from friends to Syracuse and Hartford. In December 1879 Matthias Rice, a woodworker in Boston, began selling it as the Gem Puzzle, with one line on the lid: "Place the blocks in the box irregularly, then move until in regular order."

It was the craze of 1880: across America from January, in Europe by April, and over by July. A dentist in Worcester, Massachusetts, offered a prize for a solution. Chapman applied for a patent in February 1880 and was refused.

The trick is that half of all the ways to put the blocks in the box cannot be solved, a fact proved by William Woolsey Johnson and William Story in 1879. Sam Loyd later claimed the puzzle as his own; he had nothing to do with it (Slocum and Sonneveld, The 15 Puzzle, 2006). This tray only deals puzzles that can be solved.

## A turn

```mermaid
flowchart TD
    S(["Fifteen blocks in a tray of sixteen, scrambled; one square empty"]) --> M["Slide a block beside the gap into it"]
    M --> D{"1 to 15 in order, the gap in the corner?"}
    D -->|yes| W(["Solved"])
    D -->|no| M
```

## The rules as played here

1. Fifteen numbered blocks lie in a tray of sixteen squares, with one square empty. Slide a block next to the gap into it.
2. Bring the blocks into order: 1 to 4 along the far row, then 5 to 8, 9 to 12, and 13, 14, 15 with the gap at the bottom right.
3. Click a block beside the gap to slide it.
4. Half of all the ways to put the blocks in the tray cannot be solved: swap any two blocks of a solved tray and no sliding will ever undo it. That was the craze's cruel joke. This table only deals trays that can be solved.

**Source:** The puzzle as Matthias Rice of Boston sold it from December 1879, the Gem Puzzle: "Place the blocks in the box irregularly, then move until in regular order"; invented by Noyes Palmer Chapman, the postmaster of Canastota, New York (Slocum and Sonneveld, The 15 Puzzle, 2006). Which trays can be solved was proved by Johnson and Story in the American Journal of Mathematics in 1879. Dealing only solvable trays, the light scramble, Undo and Hint are the hall's.

### Rule choices

- **The Fifteen Puzzle:** the blocks are dealt by shuffling and keeping only an arrangement that can be solved; the light scramble is 24 random slides from the finished order. There is no score but the count of slides.

### Deal

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| A full scramble | the default |
| A light scramble |  |

## At the table

| | |
| --- | --- |
| The Scribe | None: Patience is played alone |
| Pass-and-play with a friend | No |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/fifteen-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/fifteen-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## Hint

A puzzle for one, with no Scribe to play against. Every deal can be solved: the tray never deals the half of all arrangements that cannot. Hint follows a solution the hall finds by search (weighted A*), short though not always the shortest.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** made by Noyes Palmer Chapman, postmaster of Canastota, New York; sold by Matthias Rice of Boston from December 1879 as the Gem Puzzle, with the line "Place the blocks in the box irregularly, then move until in regular order"; the craze from January to July 1880; a prize offered by a Worcester dentist; Chapman's patent application of February 1880 refused; Johnson and Story's proof of 1879 that half the arrangements cannot be solved; Loyd's claim false **Source:** Slocum and Sonneveld, *The 15 Puzzle* (2006), as summarised by Wikipedia and the authors' site; Johnson and Story, *American Journal of Mathematics* 2 (1879)

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/fifteen.js`](../../src/rules/fifteen.js) |
| Table presenter | [`src/hall/table-wing-vii.js`](../../src/hall/table-wing-vii.js) |
| 3D model | [`src/hall/build-wing-vii.js`](../../src/hall/build-wing-vii.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
