<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Sic Bo

**Wing VI · Games of the World** · traditional · China · dai siu, big and small

[← Tien Gow](tiengow.md) · [All games](README.md) · [Teen Patti →](teenpatti.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Games against the luck of the draw](README.md#games-against-the-luck-of-the-draw) |
| Exhibit id | `sicbo`: `[librarium_archives start="sicbo"]` |

## At a glance

```mermaid
mindmap
  root(("Sic Bo"))
    f0["Players"]
      v0["Any number, against the bank"]
    f1["Dice"]
      v1["Three"]
    f2["Big and Small"]
      v2["Pay 1 to 1, but lose to any triple"]
    f3["Longest shot"]
      v3["A triple of your number, 180 to 1"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Any number, against the bank |
| Dice | Three |
| Big and Small | Pay 1 to 1, but lose to any triple |
| Longest shot | A triple of your number, 180 to 1 |

## The placard

Three dice are shaken under a cover while the players bet on how they will fall: big or small, a pair, a triple, or the exact total. Sic bo means precious dice. Its other name, dai siu, big and small, is the one you hear most in Macau.

It is always called ancient, and three dice are old in China, but we have found no source that gives this game a date, and so the plaque does not. Chinese immigrants are said to have brought it to the United States early in the 20th century. England had three-dice games of its own, grand hazard and chuck-a-luck, and Crown and Anchor in Wing IV is the same idea with signs for numbers.

The cloth is a lesson in odds. The longer the shot, the better it pays and the more the bank keeps: under three counters in a hundred on Big and Small, but eighteen on a pair.

## A turn

```mermaid
flowchart TD
    S(["Twenty counters each"]) --> B["Bet on Big or Small, a number, a pair, a triple or a total"] --> O["The other player bets"]
    O --> T["Throw the three dice, turn about"] --> P["The bank pays the winners at the odds on the cloth, and takes the rest"]
    P --> E{"Twelve throws, or an empty purse?"}
    E -->|no| B
    E -->|yes| X(["The fuller purse wins"])
```

## The rules as played here

1. You and the Scribe each have twenty counters, and both bet against the bank. After twelve throws, whoever has more counters wins.
2. Three dice are thrown. Small (a total of 4 to 10) and Big (11 to 17) pay 1 to 1, but both lose when all three dice match.
3. A single number pays 1 to 1 if it comes up once, 2 to 1 for twice and 3 to 1 for three times. A pair pays 10 to 1. Any triple pays 30 to 1, and a triple of your own number 180 to 1.
4. You can also bet on the exact total: from 6 to 1 on 10 or 11 up to 60 to 1 on 4 or 17. The odds are printed on the cloth.
5. Big and Small are the bets to make: the bank keeps under three counters in a hundred there, and up to eighteen on the long shots.

**Source:** Sic Bo with the odds Wikipedia gives for the United Kingdom; Macau pays less on most of the long shots. Bets on two given numbers together, and on odd or even, are left out. Two purses against each other over twelve throws, and taking turns to throw, are the hall's.

### Rule choices

- **Sic Bo:** the odds are those Wikipedia gives for the United Kingdom; Macau pays less on most of the long shots. Odd and even, and bets on two numbers together, are left out.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/sicbo-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/sicbo-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

Sharp bets only on Big and Small, where the bank keeps least, and stakes little while it is ahead. Fair does the same with a long shot now and then. Gentle bets anywhere on the cloth, and the bank takes its counters for it.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** the names and their meaning; Macau; to the United States with Chinese immigrants early in the 20th century; the odds paid in the United Kingdom **Source:** Wikipedia, Sic bo

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/stakes.js`](../../src/rules/stakes.js) |
| 3D model | [`src/hall/build-stakes.js`](../../src/hall/build-stakes.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
