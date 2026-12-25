<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Crown and Anchor

**Wing IV · Printed Boards and Parlour Tables** · by 1821 CE · Britain · the sailors' and soldiers' game

[← Bell and Hammer](bellhammer.md) · [All games](README.md) · [Old Maid →](oldmaid.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Games against the luck of the draw](README.md#games-against-the-luck-of-the-draw) |
| Exhibit id | `crown`: `[librarium_archives start="crown"]` |

## At a glance

```mermaid
mindmap
  root(("Crown and Anchor"))
    f0["Players"]
      v0["Any number, against the banker"]
    f1["Dice"]
      v1["Three, with six signs"]
    f2["Pays"]
      v2["1, 2 or 3 to 1"]
    f3["The bank keeps"]
      v3["17 counters in 216"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Any number, against the banker |
| Dice | Three, with six signs |
| Pays | 1, 2 or 3 to 1 |
| The bank keeps | 17 counters in 216 |

## The placard

Three dice with a crown, an anchor and the four suits, and a cloth with the same six signs. The banker pays even money for one match, double for two and treble for three, and calls it fair.

It is usually said to be an 18th-century game of the Royal Navy, but nobody has found it there. The first sure sight of it is ashore, at the fair in Hyde Park for George IV's coronation in 1821, and with anchors and stars; the crown came later in the century. It was a favourite of British and Australian soldiers in the First World War, who played it in the trenches and on troopships, often against orders.

The callers had names for the signs. The crown was the sergeant-major, the anchor the mud-hook, the heart the jam tart, the diamond the curse, the spade the shovel and the club the shamrock. You will hear them at this table.

## A turn

```mermaid
flowchart TD
    S(["Twenty counters each"]) --> B["Put counters on the signs, then: no more bets"] --> O["The other player bets"]
    O --> T["Throw the three dice, turn about"] --> P["The bank pays 1, 2 or 3 to 1 for one, two or three matches, and takes the rest"]
    P --> E{"Twelve throws, or an empty purse?"}
    E -->|no| B
    E -->|yes| X(["The fuller purse wins"])
```

## The rules as played here

1. You and the Scribe each have twenty counters, and both bet against the bank. After twelve throws, whoever has more counters wins.
2. The cloth has six signs: heart, crown, diamond, spade, anchor and club. Put counters on as many as you like, then say "No more bets". The Scribe bets too, and you take turns to throw.
3. Three dice are thrown, each with the six signs on its faces. If your sign comes up once you win what you staked; twice, double; three times, treble. If it does not come up, you lose the stake.
4. It sounds like an even game, and it is not: out of every 216 counters staked the bank keeps 17 on average, nearly eight in a hundred. Every sign is as good as any other.

**Source:** Crown and Anchor as it is commonly played, paying one, two or three to one. Two purses against each other over twelve throws, and taking turns to throw, are the hall's; in the old game the banker threw. The callers' names for the signs are from soldiers' accounts of the First World War.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/crown-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/crown-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

Every sign is as good as any other, so the Scribe's level is only in how much it risks. Sharp stakes little while it is ahead and, if it is behind near the end, bets just enough to pass you. Fair bets one or two counters a throw, and Gentle up to four.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** anchors, stars, clubs, spades, hearts and diamonds at the coronation fair in Hyde Park, 1821; the crown-and-anchor form probably late 19th century; the callers' names; the First World War, and gambling forbidden **Source:** games.porg.es, Crown and Anchor, which quotes the newspapers and memoirs

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/stakes.js`](../../src/rules/stakes.js) |
| Table presenter | [`src/hall/table-stakes.js`](../../src/hall/table-stakes.js) |
| 3D model | [`src/hall/build-stakes.js`](../../src/hall/build-stakes.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
