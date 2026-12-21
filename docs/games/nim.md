<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Nim

**Wing VII · Games of Reason** · named 1901 CE · Harvard · Charles L. Bouton

[← The Tower of Hanoi](hanoi.md) · [All games](README.md) · [Kayles →](kayles.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Games of pure reason](README.md#games-of-pure-reason) |
| Exhibit id | `nim`: `[librarium_archives start="nim"]` |
| Heaps | **Three heaps: 3, 4, 5** · Marienbad: 1, 3, 5, 7 · Four heaps: 5, 7, 9, 11 |

## At a glance

```mermaid
mindmap
  root(("Nim"))
    f0["Players"]
      v0["Two"]
    f1["Heaps"]
      v1["Three or four"]
    f2["Move"]
      v2["Any number from one heap"]
    f3["Win"]
      v3["Take the last counter, or (misère) leave it"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two |
| Heaps | Three or four |
| Move | Any number from one heap |
| Win | Take the last counter, or (misère) leave it |

## The placard

Take-away games with heaps of counters are old, and were played, Charles Leonard Bouton wrote, "at a number of American colleges, and at some of the American fairs". In 1901 Bouton, a mathematician at Harvard, gave the game its name and its complete theory in the Annals of Mathematics: three heaps, a move takes any number of counters from one heap, and whoever takes the last counter wins.

His theory: write the heaps in binary and add the columns without carrying. If every column comes out even, the position is safe for the player who has just moved: whatever the other does, it can be made safe again, until the last counter. Bouton also solved the misère game, where the last counter loses, which he thought the better known.

It is counted as the start of combinatorial game theory: Sprague and Grundy showed in the 1930s that every game of this kind is a game of Nim in disguise. In Alain Resnais's film Last Year at Marienbad (1961) the same man wins it again and again, with rows of one, three, five and seven.

## A turn

```mermaid
flowchart TD
    S(["Heaps of counters on the tray"]) --> T["Choose one heap; take one counter or more from it"]
    T --> E{"Any counters left?"}
    E -->|yes| O["The other player's turn"] --> T
    E -->|no| W(["Whoever took the last counter wins (in the misère game, loses)"])
```

## The rules as played here

1. Counters lie in heaps. Take turns: take as many counters as you like from one heap, at least one and as many as the whole heap.
2. Whoever takes the last counter wins. With "Last counter loses" on, the misère game, whoever takes it loses.
3. Click a counter to take it and every counter to its right in that heap.
4. Bouton's secret: write each heap in binary and add the columns without carrying. If every column comes to an even number, the position is safe for the player who has just moved, and from it the other can never reach safety.

**Source:** Charles L. Bouton, "Nim, a game with a complete mathematical theory", Annals of Mathematics, 1901: three heaps, a move takes any number from one heap, and the player who takes the last counter wins; he gives the misère game, where the last counter loses, as the more widely known. The 1, 3, 5, 7 rows are those of the film Last Year at Marienbad (1961). The heaps of 3, 4, 5 and 5, 7, 9, 11 are the hall's.

### Rule choices

- **Nim:** Bouton's three heaps of 3, 4 and 5 are the hall's choice (Bouton gives no fixed start), as are the four heaps of 5, 7, 9 and 11; the rows of 1, 3, 5 and 7 are the film's. The misère switch is Bouton's own variant.

### Heaps

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Three heaps: 3, 4, 5 | the default |
| Marienbad: 1, 3, 5, 7 |  |
| Four heaps: 5, 7, 9, 11 |  |

### Rules you can turn on or off

Each is a button under Options. Changing one restarts the game.

| Rule | Default |
| --- | --- |
| Last counter loses | off |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/nim-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/nim-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

At Sharp the Scribe plays Bouton's rule exactly: it leaves the heaps with an even count in every binary column (the nim-sum zero), and near the misère end it leaves an odd number of single counters. Gentle and Fair play the rule some of the time.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** the name and complete theory from Charles L. Bouton, *Annals of Mathematics* 3 (1901–02), pp. 35–39; three heaps; any number from one heap; the last counter wins; the misère form, which Bouton thought "more widely known"; played "at a number of American colleges"; Sprague and Grundy in the 1930s; the rows of 1, 3, 5 and 7 in *Last Year at Marienbad* (1961) **Source:** Bouton's paper; Wikipedia

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/nim.js`](../../src/rules/nim.js) |
| Table presenter | [`src/hall/table-wing-vii.js`](../../src/hall/table-wing-vii.js) |
| 3D model | [`src/hall/build-wing-vii.js`](../../src/hall/build-wing-vii.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
