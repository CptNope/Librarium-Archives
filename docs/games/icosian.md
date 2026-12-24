<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# The Icosian Game

**Wing VII · Games of Reason** · 1857 CE · Dublin · William Rowan Hamilton

[← Tangram](tangram.md) · [All games](README.md) · [Noughts and Crosses →](noughts.md)

| | |
| --- | --- |
| In the Archives | Playable, alone: there is no Scribe at this table |
| Rules | Rules survive in print |
| How we know them | Rules survive in print |
| Family | [Puzzles for one](README.md#puzzles-for-one) |
| Exhibit id | `icosian`: `[librarium_archives start="icosian"]` |
| Start | **The Scribe lays five pegs** · Start anywhere |

## At a glance

```mermaid
mindmap
  root(("The Icosian Game"))
    f0["Players"]
      v0["One, or two"]
    f1["Holes"]
      v1["Twenty, on a flattened dodecahedron"]
    f2["Aim"]
      v2["A voyage through every hole and back"]
    f3["Sold"]
      v3["Jaques and Son, 1859"]
    s["Rules"]
      sv["Rules survive in print"]
```

| | |
| --- | --- |
| Players | One, or two |
| Holes | Twenty, on a flattened dodecahedron |
| Aim | A voyage through every hole and back |
| Sold | Jaques and Son, 1859 |

## The placard

Twenty holes on a board, each joined by lines to three others: the corners of a dodecahedron, pressed flat. Lay twenty numbered pegs along the lines through every hole once and back to the start, a voyage round the world. Sir William Rowan Hamilton, Astronomer Royal of Ireland, invented it in 1856 and showed it to the British Association in Dublin in 1857.

For Hamilton the game was the playful face of his icosian calculus, an algebra of the symmetries of the dodecahedron. On his friend John Graves's advice he sold the rights to Jaques and Son of London for twenty-five pounds, and from 1859 they sold it as a flat board and as The Travellers' Dodecahedron, a solid with a handle. It did not sell: players found it too easy.

In the game for two, one player lays the first five pegs and the other must finish the voyage. There are thirty different voyages on the board. Paths through every point of a network are still called Hamiltonian, and finding them on large networks is among the hardest problems in computing.

## A turn

```mermaid
flowchart TD
    S(["Pegs 1 to 5 laid in a row, or none"]) --> P["Lay the next peg in a hole joined to the last"]
    P --> D{"Twenty pegs, and 20 joined to 1?"}
    D -->|yes| W(["A voyage round the world"])
    D -->|no| C{"Any way on?"}
    C -->|yes| P
    C -->|no| B["Take back the last peg"] --> P
```

## The rules as played here

1. The board is a dodecahedron pressed flat: twenty holes, each joined by lines to three others. Lay the numbered pegs 1 to 20 in order along the lines, through every hole once, so that peg 20 is joined to peg 1: a voyage round the world.
2. In Hamilton's game for two, one player lays the first five pegs in a row and the other must finish the voyage. Here the Scribe lays the five; at Sharp it chooses five that leave the fewest ways to finish. Or start anywhere and lay all twenty yourself.
3. Click a ring to lay the next peg there. If you are stuck, take back your last peg and try another way: the Scribe's five stay where they are.
4. Hamilton worked such voyages out with his "icosian calculus", an algebra of the dodecahedron's turnings that he presented to the British Association in 1857.

**Source:** Hamilton's own description to the British Association in Dublin (1857) and Jaques and Son's game of 1859, as given by Norman Biggs and the Wikipedia article on the game: twenty holes on a flattened dodecahedron, numbered pegs laid in order, and the game for two in which one player lays five pegs and the other finishes. The Scribe's choice of five, taking pegs back, and Hint are the hall's.

### Rule choices

- **The Icosian Game:** in Hamilton's game for two one player lays five pegs and the other finishes; here the Scribe is the first player. Taking a peg back is the hall's.

### Start

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| The Scribe lays five pegs | the default |
| Start anywhere |  |

## At the table

| | |
| --- | --- |
| The Scribe | None: Patience is played alone |
| Pass-and-play with a friend | No |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/icosian-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/icosian-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## Hint

The Scribe lays the first five pegs, as the first player does in Hamilton's game for two: any row of five that can be finished, and at Sharp a row that leaves the fewest ways to finish (two, of the thirty voyages on the board). Hint finds a voyage from where you are by search, or tells you to take a peg back.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** invented by Hamilton in 1856 and shown to the British Association in Dublin in 1857; his icosian calculus; sold to Jaques and Son on John Graves's advice for a £25 fee; sold from 1859 as a flat board and as *The Travellers' Dodecahedron, or a voyage round the world*; "too easy"; numbered pegs laid in order; the game for two, five pegs then finish; thirty voyages **Source:** Wikipedia (citing Biggs 1995, Sowell 2001 and the Puzzle Museum); Trinity College Dublin's Hamilton pages; David Darling's *Encyclopedia of Science*; the hall's own search, which finds 60 voyages from one hole, thirty each way round

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/icosian.js`](../../src/rules/icosian.js) |
| Table presenter | [`src/hall/table-wing-vii.js`](../../src/hall/table-wing-vii.js) |
| 3D model | [`src/hall/build-wing-vii.js`](../../src/hall/build-wing-vii.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
