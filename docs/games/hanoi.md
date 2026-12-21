<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# The Tower of Hanoi

**Wing VII · Games of Reason** · 1883 CE · Paris · Édouard Lucas

[← The Fifteen Puzzle](fifteen.md) · [All games](README.md) · [Nim →](nim.md)

| | |
| --- | --- |
| In the Archives | Playable, alone: there is no Scribe at this table |
| Rules | Still sold |
| How we know them | Still sold |
| Family | [Puzzles for one](README.md#puzzles-for-one) |
| Exhibit id | `hanoi`: `[librarium_archives start="hanoi"]` |
| Discs | 3 discs · 4 discs · **5 discs** · 6 discs · 7 discs · 8 discs (1883) |

## At a glance

```mermaid
mindmap
  root(("Tower of Hanoi"))
    f0["Players"]
      v0["One"]
    f1["Discs"]
      v1["Eight in 1883; three to eight here"]
    f2["Fewest moves"]
      v2["2ⁿ − 1: 255 for eight"]
    s["Rules"]
      sv["Still sold"]
```

| | |
| --- | --- |
| Players | One |
| Discs | Eight in 1883; three to eight here |
| Fewest moves | 2ⁿ − 1: 255 for eight |

## The placard

Three pegs and a tower of eight wooden discs: move the tower to another peg, one disc at a time, never a larger disc on a smaller. It came out in Paris in 1883 as "an authentic brain-teaser of the Annamites, brought back from Tonkin by Professor N. Claus (of Siam), Mandarin of the College of Li-Sou-Stian". The professor was an anagram of Lucas d'Amiens: Édouard Lucas, a mathematician teaching in Paris.

The box told of the tower of Brahma in the temple of Benares: sixty-four discs of pure gold, moved by priests day and night, and when the last was moved the world would end. The fewest moves for n discs is 2 to the power n, less one: 255 for the box of eight, and for sixty-four, at a move a second, more than five hundred billion years.

The puzzle became a favourite of teachers of recursion: to move a tower of n discs, move the n - 1 above the largest out of the way, move the largest, and move the n - 1 back on top.

## A turn

```mermaid
flowchart TD
    S(["The tower on the left-hand peg, largest at the bottom"]) --> M["Move the top disc of one peg onto another peg"]
    M --> C{"Is it on a smaller disc?"}
    C -->|yes| X["Not allowed: take it back"] --> M
    C -->|no| D{"The whole tower on the right-hand peg?"}
    D -->|yes| W(["Solved: in 2ⁿ − 1 moves is the fewest"])
    D -->|no| M
```

## The rules as played here

1. A tower of discs stands on the left-hand peg, the largest at the bottom. Move the whole tower to the right-hand peg.
2. Move one disc at a time: the top disc of any peg, onto another peg. Never put a disc on a smaller one.
3. Click the top disc of a peg, then the ring on the peg it goes to. The counter shows your moves against the fewest possible: for n discs, 2 to the power n, less one.
4. Lucas's box held eight discs: 255 moves at the least. His legend gave the priests of Brahma sixty-four discs of gold, and the world would end when they finished.

**Source:** The rules and the legend as Édouard Lucas published them in Paris in 1883, as the work of "Professor N. Claus (of Siam), Mandarin of the College of Li-Sou-Stian" (an anagram of Lucas d'Amiens), with eight discs; the English translation of the instructions by Paul K. Stockmeyer. Fewer discs, the move counter, Undo and Hint are the hall's.

### Rule choices

- **The Tower of Hanoi:** the tower starts on the left-hand peg and is finished on the right-hand one, as Lucas's box asks. Five discs by default; eight, as sold in 1883, is a choice.

### Discs

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| 3 discs |  |
| 4 discs |  |
| 5 discs | the default |
| 6 discs |  |
| 7 discs |  |
| 8 discs (1883) |  |

## At the table

| | |
| --- | --- |
| The Scribe | None: Patience is played alone |
| Pass-and-play with a friend | No |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/hanoi-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/hanoi-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## Hint

A puzzle for one, with no Scribe to play against. Hint gives the next move of the shortest solution from wherever the discs stand, worked out afresh each time.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** Paris, 1883, as the work of "Professor N. Claus (of Siam), Mandarin of the College of Li-Sou-Stian", an anagram of Lucas d'Amiens; an authentic brain-teaser "of the Annamites, brought back from Tonkin"; eight wooden discs; the tower of Brahma at Benares with sixty-four discs of gold; 2ⁿ − 1 moves **Source:** The 1883 instructions in Paul K. Stockmeyer's English translation (College of William and Mary); Wikipedia

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/hanoi.js`](../../src/rules/hanoi.js) |
| Table presenter | [`src/hall/table-wing-vii.js`](../../src/hall/table-wing-vii.js) |
| 3D model | [`src/hall/build-wing-vii.js`](../../src/hall/build-wing-vii.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
