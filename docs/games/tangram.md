<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Tangram

**Wing VII · Games of Reason** · by 1813 CE · China · then the world

[← Toguz Korgool](toguz.md) · [All games](README.md) · [The Icosian Game →](icosian.md)

| | |
| --- | --- |
| In the Archives | Playable, alone: there is no Scribe at this table |
| Rules | Still played |
| How we know them | Still played |
| Family | [Puzzles for one](README.md#puzzles-for-one) |
| Exhibit id | `tangram`: `[librarium_archives start="tangram"]` |
| Figure | **The square** · The triangle · The rectangle · The parallelogram · The trapezoid · A house · A boat · A tower |

## At a glance

```mermaid
mindmap
  root(("Tangram"))
    f0["Players"]
      v0["One"]
    f1["Pieces"]
      v1["Seven, cut from a square"]
    f2["Aim"]
      v2["Fill the figure with all seven"]
    f3["Craze"]
      v3["Europe and America, 1817–1818"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | One |
| Pieces | Seven, cut from a square |
| Aim | Fill the figure with all seven |
| Craze | Europe and America, 1817–1818 |

## The placard

Seven pieces cut from one square: two large triangles, a medium one, two small ones, a square and a parallelogram. In China it is qiqiao ban, the seven boards of skill. The oldest books of figures to survive were printed there in 1813, and sets carved in ivory were sold to Western merchants in Canton by about 1802.

Ships carried the puzzle west. In 1817 and 1818 books of tangram figures were printed in London, Paris, Copenhagen, Amsterdam, Milan and New York, and Europe had its first puzzle craze; a French cartoon showed a couple bent over the pieces while their baby screamed.

In 1903 Sam Loyd's The Eighth Book of Tan gave the puzzle a history four thousand years old, the work of a god named Tan. It was a hoax, and by 1910 scholars had found no trace of Tan in Chinese tradition. In 1942 two mathematicians, Wang Fu Traing and Hsiung Chuan-Chih, proved that the seven pieces make exactly thirteen convex figures; five of them are among the figures at this table.

## A turn

```mermaid
flowchart TD
    S(["A dark figure on the board; seven pieces in the box"]) --> H["Pick up a piece"]
    H --> T["Turn it (or turn the parallelogram over)"] --> L["Lay it where it fits inside the figure"]
    L --> D{"All seven down?"}
    D -->|yes| W(["Filled"])
    D -->|no| H
```

## The rules as played here

1. Seven pieces cut from one square: two large triangles, a medium one, two small ones, a square and a parallelogram. Lay all seven to fill the dark figure on the board, with no piece over another and none outside it.
2. Click a piece in the box to pick it up. Turn it with "Turn" (an eighth of a turn each time; the parallelogram can also be turned over), then click a ring to lay it where it fits. Rings show every place the piece fits as it is turned now.
3. Click a piece on the figure to pick it up again. The figure is filled when all seven are down: any way of filling it counts.
4. The square, the triangle, the rectangle, the parallelogram and the trapezoid are five of the thirteen convex figures that the seven pieces can make. The house, the boat and the tower are the hall's own.

**Source:** The seven pieces as in the Chinese books of figures from 1813 and the European books of 1817 and after (Jerry Slocum, The Tangram Book, 2003, as summarised by the British Library and Wikipedia). The thirteen convex figures were found by Wang Fu Traing and Hsiung Chuan-Chih (1942). The figures here, picking up and turning, the rings and Hint are the hall's.

### Rule choices

- **Tangram:** the figures are the hall's: the square, the triangle, the rectangle, the parallelogram and the trapezoid (five of the thirteen convex figures of 1942), a house, a boat and a tower. Pieces are laid at one of eight turns of 45°, where a corner meets a corner of the figure or of a piece already down; any way of filling the figure counts.

### Figure

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| The square | the default |
| The triangle |  |
| The rectangle |  |
| The parallelogram |  |
| The trapezoid |  |
| A house |  |
| A boat |  |
| A tower |  |

## At the table

| | |
| --- | --- |
| The Scribe | None: Patience is played alone |
| Pass-and-play with a friend | No |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/tangram-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/tangram-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## Hint

A puzzle for one, with no Scribe to play against. Hint takes you one step at a time towards a filling: the figure's own solution if the pieces down agree with it, or one found by a short search from them; if no filling keeps them, it tells you which piece to pick up.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** seven pieces cut from a square; *qiqiao ban*, "seven boards of skill"; the oldest surviving books of figures printed in China in 1813; ivory sets sold in Canton by about 1802; books printed in 1817 and 1818 in London, Paris, Copenhagen, Amsterdam, Milan and New York; a French cartoon of a couple ignoring their screaming baby; Sam Loyd's *The Eighth Book of Tan* (1903), a hoax shown up by 1910; the thirteen convex figures (Wang Fu Traing and Hsiung Chuan-Chih, 1942) **Source:** Jerry Slocum, *The Tangram Book* (2003), as summarised by chinesepuzzles.org, HowStuffWorks and The Conversation; the British Library's Asian and African studies blog (2014); Wikipedia

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/tangram.js`](../../src/rules/tangram.js) |
| Table presenter | [`src/hall/table-wing-vii.js`](../../src/hall/table-wing-vii.js) |
| 3D model | [`src/hall/build-wing-vii.js`](../../src/hall/build-wing-vii.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
