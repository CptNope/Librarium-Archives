<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Roulette

**Wing IV · Printed Boards and Parlour Tables** · 1796 CE · France · the little wheel

[← Cassino](cassino.md) · [All games](README.md) · [The Game of Hope →](hope.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Games against the luck of the draw](README.md#games-against-the-luck-of-the-draw) |
| Exhibit id | `roulette`: `[librarium_archives start="roulette"]` |
| Wheel | **One zero (Homburg, 1843)** · Zero and double zero (Paris, 1796) |

## At a glance

```mermaid
mindmap
  root(("Roulette"))
    f0["Players"]
      v0["Any number, against the bank"]
    f1["Wheel"]
      v1["37 pockets, or 38 with a double zero"]
    f2["Pays"]
      v2["35 to 1 on a number"]
    f3["The bank keeps"]
      v3["1 in 37, or 1 in 19"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Any number, against the bank |
| Wheel | 37 pockets, or 38 with a double zero |
| Pays | 35 to 1 on a number |
| The bank keeps | 1 in 37, or 1 in 19 |

## The placard

A wheel with numbered pockets, a ball run round its rim, and a cloth to bet on. A novel by Jacques Lablée describes the game much as it is now, at the Palais-Royal in Paris in 1796, on a wheel with two pockets for the house: a zero and a double zero.

Earlier wheels had shown the way. England played roly-poly and E.O. (even and odd) in the 18th century, and Parliament legislated against "roulet or roly-poly" in 1745. In 1843 François and Louis Blanc opened a wheel at Homburg with only one zero, so the bank took less and the players came; the family later took it to Monte Carlo.

No bet beats another. Every place on the cloth loses to the bank at the same rate, one part in 37 on the Blancs' wheel and one in 19 on the Paris wheel, because the zeros are left out of the odds. All a player chooses is how much to risk.

## A turn

```mermaid
flowchart TD
    S(["Twenty counters each"]) --> B["Put counters on the cloth, then: no more bets"]
    B --> O["The other player bets"] --> W["The wheel is spun"]
    W --> P["The bank takes the losing bets and pays the rest: 35, 2 or 1 to 1"]
    P --> E{"Twelve spins, or an empty purse?"}
    E -->|no| B
    E -->|yes| X(["The fuller purse wins"])
```

## The rules as played here

1. You and the Scribe each have twenty counters, and both bet against the bank. After twelve spins, whoever has more counters wins.
2. Click a place on the cloth to put a counter there, and again to add another. Then say "No more bets": the Scribe bets, and the wheel is spun.
3. A single number pays 35 to 1. A dozen (1 to 12, 13 to 24, 25 to 36) or a column of twelve pays 2 to 1. Red or black, odd or even, 1 to 18 or 19 to 36 pay 1 to 1.
4. When the ball falls on zero every bet loses but one on the zero itself. That is the bank's whole advantage: with one zero it keeps one counter in 37 on average, and with two zeros one in 19.
5. You may sit out a spin by placing nothing.

**Source:** Roulette as it has been played since the Paris wheels of the 1790s; the single zero is François and Louis Blanc's, Homburg, 1843. Bets on two, three, four or six numbers at once are left out, and so is the French rule that gives back half an even bet on zero. Playing two purses against each other over twelve spins is the hall's.

### Rule choices

- **Lotto and Roulette:** both are played for two at one table. At Lotto the players take turns at the bag, and numbers nobody holds are drawn past, so a game takes a few minutes. At Roulette both bet against the bank, twenty counters each, and the fuller purse after twelve spins wins; bets across two, three, four or six numbers are left out, and so is the French rule that gives back half an even bet on zero.

### Wheel

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| One zero (Homburg, 1843) | the default |
| Zero and double zero (Paris, 1796) |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/roulette-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/roulette-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

No bet on the cloth is better than another, so the Scribe's level is only in how much it risks. Sharp keeps its stakes small while it is ahead and, if it is behind near the end, bets just enough to pass you. Fair bets two or three counters a spin, and Gentle throws them about.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** Lablée's novel on the Palais-Royal, 1796, with zero and double zero; E.O. and roly-poly in England, named in a law of 1745; the Blancs' single zero, Homburg, 1843 **Source:** Wikipedia, Roulette

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/classics.js`](../../src/rules/classics.js) |
| Table presenter | [`src/hall/table-classics.js`](../../src/hall/table-classics.js) |
| 3D model | [`src/hall/build-classics.js`](../../src/hall/build-classics.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
