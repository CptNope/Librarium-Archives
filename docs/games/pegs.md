<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Peg Solitaire

**Wing IV · Printed Boards and Parlour Tables** · by 1697 CE · France · the court of Louis XIV

[← Faro](faro.md) · [All games](README.md) · [Dominoes →](dominoes.md)

| | |
| --- | --- |
| In the Archives | Playable, alone: there is no Scribe at this table |
| Rules | Still played |
| How we know them | Still played |
| Family | [Puzzles for one](README.md#puzzles-for-one) |
| Exhibit id | `pegs`: `[librarium_archives start="pegs"]` |
| Board | **English board, 33 holes** · French board, 37 holes |

## At a glance

```mermaid
mindmap
  root(("Peg Solitaire"))
    f0["Players"]
      v0["One"]
    f1["Board"]
      v1["33 holes (English) or 37 (French)"]
    f2["Aim"]
      v2["One peg left"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | One |
| Board | 33 holes (English) or 37 (French) |
| Aim | One peg left |

## The placard

Peg solitaire was a fashion at the court of Louis XIV. The French magazine Mercure galant gave its board, its rules and a few problems in August 1697, the first known description in print, and the engraver Claude Auguste Berey published a portrait of the Princesse de Soubise sitting with the board beside her.

It is a puzzle for one. Every hole holds a peg but one; a peg jumps over a neighbour into an empty hole and the peg jumped over is taken off, until no jump is left. The French board has 37 holes and the English 33; the classic English puzzle is to finish with one peg in the centre.

The puzzle has drawn mathematicians since. In 1912 Ernest Bergholt found an English solution in 18 moves, counting a chain of jumps by one peg as a single move, and in 1964 John Beasley proved that none is shorter; and a colouring of the board shows the French one cannot end with a single peg if it starts with the centre empty.

## A turn

```mermaid
flowchart TD
    S(["Every hole has a peg but one"]) --> J{"Can a peg jump?"}
    J -->|yes| M["Jump a peg over a neighbour, along a row or column, into an empty hole; take the jumped peg off"] --> J
    J -->|no| N{"One peg left?"}
    N -->|yes| W(["Solved: in the centre is the classic finish"])
    N -->|no| L(["The pegs left are your score: fewer is better"])
```

## The rules as played here

1. A puzzle for one. Every hole has a peg but one: on the English board of 33 holes the centre is empty; on the French board of 37, the hole in the middle of the second row.
2. A move jumps one peg over a peg next to it, along a row or a column (never diagonally), into an empty hole just beyond. The peg jumped over is taken off the board. Pick a peg, then the hole it lands in; a peg with one jump goes at once.
3. Go on until no peg can jump. Leave a single peg and you have solved it; on the English board, a single peg in the centre is the classic finish. Hint shows a move that can still lead to one peg, when one can.
4. The French board cannot be solved to one peg from an empty centre, which is why it starts with another hole empty.

**Source:** The rules as the Mercure galant gave them in August 1697, the first known description in print, on the boards still sold today. Choosing the French board's starting hole, Undo and Hint are the hall's.

### Rule choices

- **Peg Solitaire:** the English board of 33 holes, the centre empty, or the French of 37, the hole in the middle of the second row empty (the French board cannot be solved from an empty centre). Jump a peg over a neighbour, along a row or column, into an empty hole, and take the peg jumped over. One peg left solves it; one in the centre, on the English board, is the classic finish. There is no Scribe; Undo and Hint are open (Hint follows a known solution, or searches one out from where you are), and Give up ends the game.

### Board

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| English board, 33 holes | the default |
| French board, 37 holes |  |

## At the table

| | |
| --- | --- |
| The Scribe | None: Patience is played alone |
| Pass-and-play with a friend | No |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | No |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/pegs-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/pegs-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** the *Mercure galant* of August 1697 gives the board, the rules and problems, the first known description; Claude Auguste Berey's engraving of the Princesse de Soubise with the board; 37 holes on the French board and 33 on the English; Ernest Bergholt's 18-move English solution of 1912, which John Beasley proved shortest in 1964; the French board cannot end with one peg from an empty centre **Source:** Wikipedia, Peg solitaire

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/pegs.js`](../../src/rules/pegs.js) |
| Table presenter | [`src/hall/table-pegs.js`](../../src/hall/table-pegs.js) |
| 3D model | [`src/hall/build-pegs.js`](../../src/hall/build-pegs.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
