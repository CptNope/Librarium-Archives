<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Ludo

**Wing IV · Printed Boards and Parlour Tables** · 1896 CE · England, from India

[← Hare and Hounds](hares.md) · [All games](README.md) · [Mahjong →](mahjong.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 2, 3 or 4 players |
| Rules | Still played |
| How we know them | Still played |
| Family | [Race games](README.md#race-games) |
| Exhibit id | `ludo`: `[librarium_archives start="ludo"]` |

## At a glance

```mermaid
mindmap
  root(("Ludo"))
    f0["Patented"]
      v0["England, 1896"]
    f1["From"]
      v1["Pachisi"]
    f2["Name"]
      v2["Latin ludo, #quot;I play#quot;"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Patented | England, 1896 |
| From | Pachisi |
| Name | Latin ludo, "I play" |

## The placard

Ludo is Pachisi made simple for the Victorian nursery. The royal game of India, played with cowrie shells on a cloth cross, reached Britain through trade and empire, and in 1896 a version with a single die and a square board was patented in England as Ludo, Latin for "I play".

It travelled the world from there. The Royal Navy turned it into a rougher game called uckers, and it is still one of the first board games many children learn. The race, the six to come out and the token sent home all come straight from Pachisi, two tables away.

## A turn

```mermaid
flowchart TD
    S(["Your turn"]) --> T["Throw: the dice"]
    T --> M{"A legal move?"}
    M -->|no| N
    M -->|yes| C["Pick a piece; where it would land is ringed"]
    C --> V["Move it"]
    V --> X
    X{"Another throw? A six"} -->|yes| T
    X -->|no| W{"All four tokens home?"}
    W -->|yes| E(["You win"])
    W -->|no| N["Each other player in turn, the Scribe or a friend, throws and moves the same way"] --> S
```

## The rules as played here

1. You play red. With two players the other plays yellow, from the opposite corner; with three or four, green, yellow and blue follow clockwise. Each player has four tokens in a yard. You throw first.
2. Throw one die. A six brings a token out onto your starting square, or moves one six squares, and earns another throw.
3. Tokens run once round the board, clockwise, then turn up your own coloured column to the centre. You need the exact throw to finish.
4. Land on another player's token and it goes back to its yard. Your home column is safe from capture.
5. The first to bring all four tokens home wins. If no token can move, the turn passes.
6. Two, three or four can play: choose how many in Options, and whether the Scribe or a friend takes each seat.

**Source:** Ludo as patented in England in 1896, with the common rules: a six to come out, a six to throw again, capture by landing, and an exact throw home.

### Rule choices

- **Ludo:** two players, red and yellow, from opposite corners. A six brings a token out or moves one, and earns another throw; landing on an enemy token sends it to its yard; your home column is safe; the finish needs the exact throw. There are no blocks or safe squares on the track. Three or four can play, from the other corners.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Players at one screen | 2, 3 or 4, chosen under Options; each seat beyond yours goes to the Scribe or to a friend |
| Online with friends | Yes, at a table of 2, 3 or 4, on their own devices; the Scribe plays any seat no person takes (see [Online play](../online.md#choosing-how-many-sit-at-the-table)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | No |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/ludo-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/ludo-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Method:** Rules of thumb: scored moves for dice games; Mehen, two throws ahead at Sharp; Liubo, two throws ahead at Sharp; Faro, as a punter beside you; Bell and Hammer, bidding up to each card's sampled worth; Generala, keeping the dice worked out exactly over every throw; Shut the Box, the exact score to expect from every set of tiles; Pig, the exact chance of winning from every position. See [the Scribe](../scribe.md).

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 81% | 65% | 600 and 1,000 |

**Game by game:** Captures, coming out, getting home. Sharp counts how many enemy tokens could reach a square in one throw

## Sources

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/ludo.js`](../../src/rules/ludo.js) |
| Table presenter | [`src/hall/table-ludo.js`](../../src/hall/table-ludo.js) |
| 3D model | [`src/hall/build-round-five.js`](../../src/hall/build-round-five.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
