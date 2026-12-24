<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Lotto

**Wing IV · Printed Boards and Parlour Tables** · 1778 CE · France, from Italy · the ancestor of bingo

[← Nain Jaune](nainjaune.md) · [All games](README.md) · [Patience →](patience.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played, as bingo and tombola |
| Family | [Games against the luck of the draw](README.md#games-against-the-luck-of-the-draw) |
| Exhibit id | `lotto`: `[librarium_archives start="lotto"]` |
| To win | **First to a row** · First to a full ticket |

## At a glance

```mermaid
mindmap
  root(("Lotto"))
    f0["Players"]
      v0["Any number (two here)"]
    f1["Ticket"]
      v1["Three rows of nine, fifteen numbers"]
    f2["Numbers"]
      v2["1 to 90"]
    f3["Win"]
      v3["Cover a row, or the whole ticket"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Any number (two here) |
| Ticket | Three rows of nine, fifteen numbers |
| Numbers | 1 to 90 |
| Win | Cover a row, or the whole ticket |

## The placard

Bingo began as a lottery. Numbers were being drawn for prizes in Italy by about 1530, and by 1778 the French were playing Le Lotto at home, with a bag of numbers and a printed ticket: three rows of nine squares, with five numbers from 1 to 90 in every row.

That ticket has hardly changed. British bingo halls still use it, and families in Italy still play a cousin of it, tombola. In the United States the game went round the carnivals as Beano, played with dried beans; Edwin Lowe, a toy salesman, saw it near Atlanta in December 1929 and sold it to the nation as Bingo, on a card of five by five.

It is the plainest game in the hall. There is nothing to decide, only a number to listen for, and the Scribe has exactly the chance that you have.

## A turn

```mermaid
flowchart TD
    S(["A ticket each, ninety numbers in the bag"]) --> D["Draw until a number comes up that somebody has"]
    D --> C["Whoever has it covers it"]
    C --> F{"A full row (or ticket)?"}
    F -->|yes| X(["That player wins; both, if both have it"])
    F -->|no| O["The other player draws"] --> D
```

## The rules as played here

1. You and the Scribe each have a ticket: three rows of nine squares, with five numbers in every row. The first column holds 1 to 9, the next 10 to 19, and so on to 80 to 90.
2. The bag holds the numbers 1 to 90. Take turns to draw. Numbers that nobody has are put aside, and drawing goes on until one comes up that is on a ticket.
3. When your number is called, click it on your ticket to cover it with a counter. If you both have it, you both cover it.
4. The first to cover all five numbers of a row wins. For a longer game choose the full ticket (under Options): all fifteen numbers. If you both finish on the same number, the game is shared.
5. There is nothing to decide in lotto: it is pure luck, and the Scribe has no better chance than you at any level.

**Source:** The French game Le Lotto of 1778 as Wikipedia's article on bingo gives it: tickets of three rows by nine columns, five numbers a row, 1 to 90. Taking turns at the bag, and drawing on past numbers nobody holds, are the hall's.

### Rule choices

- **Lotto and Roulette:** both are played for two at one table. At Lotto the players take turns at the bag, and numbers nobody holds are drawn past, so a game takes a few minutes. At Roulette both bet against the bank, twenty counters each, and the fuller purse after twelve spins wins; bets across two, three, four or six numbers are left out, and so is the French rule that gives back half an even bet on zero.

### To win

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| First to a row | the default |
| First to a full ticket |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/lotto-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/lotto-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

There is nothing for the Scribe to decide, and it plays the same at every level: your chances are equal.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** numbers drawn in Italy by about 1530; Le Lotto in France, 1778, three rows by nine columns, five numbers a row, 1 to 90; Edwin Lowe and Beano near Atlanta, December 1929 **Source:** Wikipedia, Bingo (American version) and Bingo (British version); Library of Congress blog on Bingo

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/classics.js`](../../src/rules/classics.js) |
| Table presenter | [`src/hall/table-classics.js`](../../src/hall/table-classics.js) |
| 3D model | [`src/hall/build-classics.js`](../../src/hall/build-classics.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
