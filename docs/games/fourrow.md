<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Four in a Row

**Wing V · The Modern Board Game** · a patent of 1946 · The Captain's Mistress, and other tales

[← Pig](pig.md) · [All games](README.md) · [Shut the Box →](shutbox.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Alignment, connection and blocking](README.md#alignment-connection-and-blocking) |
| Exhibit id | `fourrow`: `[librarium_archives start="fourrow"]` |

## At a glance

```mermaid
mindmap
  root(("Four in a Row"))
    f0["Players"]
      v0["Two"]
    f1["Board"]
      v1["Seven chutes, six deep"]
    f2["Balls"]
      v2["21 each"]
    f3["Solved"]
      v3["A win for the first player (1988)"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two |
| Board | Seven chutes, six deep |
| Balls | 21 each |
| Solved | A win for the first player (1988) |

## The placard

Drop a ball down a chute and it falls as far as it can. That is all that separates this from Noughts and Crosses, and it changes everything: each ball you drop gives the other player the place above it.

The old name for it is the Captain's Mistress. Captain Cook, they say, spent so many evenings in his cabin over the game that his crew guessed at another reason. It is a good story, and nobody has found any evidence for it. The earliest proof of a game of dropped pieces and lines is an American patent filed by Theodore Duncan in 1946. A wooden set with chutes and balls was once dated to about 1905, but it carries the name of a cognac that was advertising the same set in the 1970s.

The plastic form that most people know came out in 1974. In 1988 James D. Allen and Victor Allis, working separately, showed that whoever goes first can always win, beginning in the middle.

## A turn

```mermaid
flowchart TD
    S(["Your turn"]) --> D["Drop a ball down a chute with room"]
    D --> F{"Four in a row?"}
    F -->|yes| X(["You win"])
    F -->|no| E{"All forty-two places full?"}
    E -->|yes| N(["A draw"])
    E -->|no| O["The other player's turn"] --> S
```

## The rules as played here

1. You have the dark balls and go first; the Scribe has the light ones. There are twenty-one each.
2. Take turns to drop a ball down one of the seven chutes. It falls to the lowest empty place.
3. The first to have four of their own in an unbroken line, across, upright or slanting, wins. If all forty-two places fill without one, it is a draw.
4. Whoever goes first can always win, if they begin in the middle and never slip. At Sharp the Scribe will find it hard to forgive a slip.

**Source:** The usual rules of the dropping form of four in a row, on seven chutes of six. That the first player wins was shown separately by James D. Allen and Victor Allis in 1988.

### Rule choices

- **Four in a Row:** a wooden stand with chutes and balls, drawn for the hall, and not the modern plastic product. The Captain Cook story is on the placard as a story.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/fourrow-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/fourrow-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

Sharp has a search of its own, fast enough to see the end of the game from about the middle. Before that it values threes whose empty place it will be the one to fill. It may still be beaten from the first move, but only by faultless play. Fair looks four moves ahead, and Gentle drops three balls in ten at random.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** no evidence for the Captain Cook story; Theodore R. Duncan's patent, filed 6 August 1946; the Remy Martin set and its advertisement of the 1970s **Source:** James Masters, Online Guide to Traditional Games, Four in a Row
- **Claims:** the plastic form of 1974; solved by James D. Allen and Victor Allis **Source:** Wikipedia, Connect Four

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/boards.js`](../../src/rules/boards.js) |
| Table presenter | [`src/hall/table-boards.js`](../../src/hall/table-boards.js) |
| 3D model | [`src/hall/build-boards.js`](../../src/hall/build-boards.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
