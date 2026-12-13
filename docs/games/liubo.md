<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Liubo

**Wing II · Strategy Takes the Table** · by the 4th century BCE · China · Warring States to Han

[← Petteia](petteia.md) · [All games](README.md) · [Weiqi (Go) →](go.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Rules reconstructed |
| How we know them | Lost; reconstructions only |
| Family | [Race games](README.md#race-games) |
| Exhibit id | `liubo`: `[librarium_archives start="liubo"]` |
| Game | **Six fish to win** · Three fish (a short game) |

## At a glance

```mermaid
mindmap
  root(("Liubo"))
    f0["Pieces"]
      v0["Six a side"]
    f1["Moves"]
      v1["Six throwing sticks"]
    f2["Rules"]
      v2["Lost; our own reconstruction"]
    s["Rules"]
      sv["Rules reconstructed"]
```

| | |
| --- | --- |
| Pieces | Six a side |
| Moves | Six throwing sticks |
| Rules | Lost; our own reconstruction |

## The placard

Liubo, "six sticks", was the great board game of Han dynasty China, played by emperors and buried with nobles. The oldest boards come from a 4th-century BCE tomb at Pingshan in Hebei, and a complete set in a lacquer box was found in 1973 in a 2nd-century BCE tomb at Mawangdui.

Each player had six pieces, moved by throws of six sticks, and a piece that reached a certain place was stood on end and became an "owl". The board's T, L and V marks also appear on bronze mirrors of the time. After the Han the game faded, perhaps losing out to weiqi, and by the 14th century no one knew how to play it. More than a thousand bamboo slips with its rules from the tomb of the Marquis of Haihun, opened in 2015, were reported in 2019; until they are fully read, every modern version is a reconstruction.

This table plays one of our own. A Jin-dynasty Book of Ancient Bo, quoted by a later writer, says two fish were placed in the water at the board's centre, that catching them won tokens, and that six tokens won the game; Lien-sheng Yang's reconstruction of 1947 has pieces kill one another. Here pieces run a ring of the board's marks, a piece that comes round is stood up as an owl, and owls fish at the water's edge. The ring and the rest are our guesses.

> The rules are lost. This table plays a reconstruction of our own, a guess like every Liubo played today. The board, pieces and sticks are new, after the Mawangdui set.

## A turn

```mermaid
flowchart TD
    S(["Six pieces each off the board; two fish in the water"]) --> T["Throw six sticks: count the marked sides; none counts 6"]
    T --> M["Move one piece that many stations round the ring, or bring one on at your T"]
    M --> K{"An owl landing on an enemy piece, off the T marks?"}
    K -->|yes| X["It kills it: back off the board"] --> R
    K -->|no| R{"Came round to your own T?"}
    R -->|yes| O["Stood on end: an owl"] --> N
    R -->|no| F{"An owl ending on a T?"}
    F -->|yes| C["It catches a fish: one token"] --> W{"Six tokens?"}
    F -->|no| N
    W -->|yes| E(["You win"])
    W -->|no| N["The other player throws"] --> T
```

## The rules as played here

1. The rules of Liubo are lost. This table plays a reconstruction of our own, built on the few things the sources say; it is a guess, like every Liubo played today.
2. Pieces travel a ring of sixteen stations: the board's T, L and V marks and the four circles between them, taken in turn round the board. You have six pale pieces and enter at the T on your side of the water; the Scribe has six black ones and enters at the T across from you. Both go the same way round.
3. Throw six sticks and count the marked sides: 1 to 6 count as many, and none counts 6 too. Each throw moves one of your pieces that many stations: bring a piece onto the board (your T is the first station) or move one already on it.
4. Two pieces never share a station: a piece may pass over others but not land on one.
5. A piece that comes all the way round to your T again is stood on end there, as an "owl" (a throw that would take it further ends there). Owls go on round the ring.
6. An owl may land on one of the Scribe's pieces and kill it: the piece goes back off the board to start again, owl or not. Nothing is killed on a T, at the edge of the water, and an ordinary piece kills nothing.
7. An owl that ends its move on any of the four T marks, at the edge of the water, catches a fish: take a token. The fish goes back into the water at once.
8. You must move if you can. The first to take six tokens wins (or three, for a short game, under Options).

**Source:** A reconstruction of our own. The six pieces and six sticks follow the Mawangdui set; the owl, the fish in the water and the six tokens follow the Book of Ancient Bo, as quoted by Zhang Zhan; killing follows Lien-sheng Yang (1947). The route, the throws, entering, which pieces kill and where owls fish are our choices. More than a thousand bamboo slips of rules from the Haihun tomb, reported in 2019, may one day say how it was really played.

### Rule choices

- **Liubo:** no rules survive, so the table plays a reconstruction of our own, and the placard and the rules say so. What it keeps from the sources: six pieces and six sticks a side (the Mawangdui set); the owl, the fish in the water and six tokens to win (the *Book of Ancient Bo*, as quoted by Zhang Zhan); and killing (Lien-sheng Yang, 1947). What it invents: a ring of sixteen stations through the T, L and V marks and the four circles, run the same way round by both sides from opposite T's; the sticks counted 1 to 6 by marked sides, none counting 6; one piece to a station; a piece that comes round to its own T stood on end as an owl; only an owl kills, and never on a T; an owl ending on a T catches a fish (a token). First to six tokens wins, or three for a short game. The Haihun slips of rules found in 2019 are still being read.

### Game

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Six fish to win | the default |
| Three fish (a short game) |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | No |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/liubo-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/liubo-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 276–24 | 230–70 | 300 each, seats swapped; with only owls killing and the T's safe, a game runs about 150 moves |

**Game by game:** Fish caught; each piece on the board, an owl worth more, by how far it has come round; against that, the chance an enemy owl can reach each of its pieces with one throw (a piece on a T is safe), and the chance its own owls end on a T next throw. Sharp looks two throws ahead

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claim as it stood:** Rule slips "found in the tomb of the Marquis of Haihun in 2019" **What the sources say:** The tomb was excavated by 2015; the 1,000+ liubo slips were reported in March 2019 **Verdict:** Changed to "opened in 2015, were reported in 2019"
- **Claims:** the rules are lost and every modern version is a reconstruction; the *Book of Ancient Bo* (Jin dynasty), as quoted by a later commentator, has two fish in the water, tokens for catching them and six tokens to win; Lien-sheng Yang's reconstruction of 1947 has pieces kill one another; the table's ring of sixteen stations, its throws, entering and fishing are our own **Source:** Wikipedia, Liubo (game); Archaeology, March 2019 (the Haihun slips)

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/liubo.js`](../../src/rules/liubo.js) |
| Table presenter | [`src/hall/table-liubo.js`](../../src/hall/table-liubo.js) |
| 3D model | [`src/hall/build-liubo.js`](../../src/hall/build-liubo.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
