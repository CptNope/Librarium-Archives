<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Craps

**Wing IV · Printed Boards and Parlour Tables** · c. 1805 CE · New Orleans · Hazard made simple

[← Durak](durak.md) · [All games](README.md) · [Skat →](skat.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Games against the luck of the draw](README.md#games-against-the-luck-of-the-draw) |
| Exhibit id | `craps`: `[librarium_archives start="craps"]` |

## At a glance

```mermaid
mindmap
  root(("Craps"))
    f0["Players"]
      v0["Any number, against the bank"]
    f1["Dice"]
      v1["Two"]
    f2["Win"]
      v2["7 or 11, or make your point"]
    f3["The bank keeps"]
      v3["About 7 counters in 500"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Any number, against the bank |
| Dice | Two |
| Win | 7 or 11, or make your point |
| The bank keeps | About 7 counters in 500 |

## The placard

Craps is Hazard with one rule taken out. In Hazard, at the first dice in Wing I, the caster may call any main from 5 to 9. In craps the main is always 7, which was the best one to call anyway. The change is credited to Bernard de Marigny, a young landowner who brought Hazard home to New Orleans from London in about 1805, and who later named a street in his new suburb Rue de Craps.

His own circle did not care for it. Field hands and deckhands did, and the game went up the Mississippi on the riverboats. In about 1907 John H. Winn, a dicemaker, drew a cloth on which players could also bet against the thrower. That made loaded dice useless to the house, and nearly every craps table since has been his.

The name is thought to come from crabs, the old word at Hazard for a throw of two aces.

## A turn

```mermaid
flowchart TD
    S(["Both players bet"]) --> T["The first throw"]
    T -->|"7 or 11"| W["Pass wins"] --> N
    T -->|"2, 3 or 12"| L["Pass loses"] --> N
    T -->|"any other total"| P["That is the point: throw again"]
    P -->|"the point"| W
    P -->|"a seven"| O["Pass loses, and the dice change hands"] --> N
    P -->|"anything else"| P
    N{"Ten games, or an empty purse?"} -->|no| S
    N -->|yes| X(["The fuller purse wins"])
```

## The rules as played here

1. You and the Scribe each have twenty counters, and both bet against the bank. After ten games, whoever has more counters wins.
2. The first throw of two dice: 7 or 11 is a natural, and Pass wins. 2, 3 or 12 is craps, and Pass loses. Any other total becomes the point.
3. Then the thrower goes on until the point comes again, and Pass wins, or a seven comes first, and Pass loses. The bets wait on the cloth until then.
4. Don't Pass is the other side of the bet, except that 12 on the first throw only gives it back. Both pay 1 to 1.
5. Three more bets are settled by the first throw: the Field (2, 3, 4, 9, 10, 11 or 12) pays 1 to 1, and 2 to 1 on 2 or 12; any seven pays 4 to 1; any craps (2, 3 or 12) pays 7 to 1.
6. The thrower keeps the dice until a seven beats the point; then they pass to the other player. Pass and Don't Pass lose least to the bank, about seven counters in five hundred.

**Source:** Bank craps as American casinos play it, with John H. Winn's Don't Pass (12 barred). Come bets, odds behind the line and the bets on single points are left out. Two purses against each other over ten games are the hall's.

### Rule choices

- **Craps and Crown and Anchor:** two purses of twenty counters bet against the bank, as at Roulette. At Craps the Pass, Don't Pass (12 barred), Field, any seven and any craps are offered, and the last three only on the first throw; come bets, odds and place bets are left out, and the thrower keeps the dice until a seven beats the point. At Crown and Anchor the players take turns to throw, where the old game had the banker throw.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/craps-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/craps-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

Sharp keeps to Pass and Don't Pass, where the bank keeps least, and stakes little while it is ahead. Fair adds one of the first-throw bets now and then. Gentle bets anywhere.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** Hazard brought from London to New Orleans by Bernard de Marigny, about 1805, with the main fixed at 7; Rue de Craps; taken up by field hands and deckhands; John H. Winn's Don't Pass, about 1907 **Source:** Wikipedia, Craps
- **Claims:** Pass loses 7 in 495, Don't Pass 3 in 220 **Source:** worked out by the hall's engine; agrees with randomservices.org, Craps

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/stakes.js`](../../src/rules/stakes.js) |
| 3D model | [`src/hall/build-stakes.js`](../../src/hall/build-stakes.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
