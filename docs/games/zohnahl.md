<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Zohn Ahl

**Wing VI · Games of the World** · recorded in the 1890s · The Kiowa, on the southern Great Plains

[← Jungle](jungle.md) · [All games](README.md) · [Kōnane →](konane.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Rules recorded by Culin |
| How we know them | Recorded by Culin (1898, 1907) |
| Family | [Race games](README.md#race-games) |
| Exhibit id | `zohnahl`: `[librarium_archives start="zohnahl"]` |
| Game | **8 counters** · 16 counters |

## At a glance

```mermaid
mindmap
  root(("Zohn Ahl"))
    f0["People"]
      v0["Kiowa"]
    f1["Board"]
      v1["Forty stones round the ahl stone, with two creeks"]
    f2["Throws"]
      v2["Four staves, one marked as the sahe"]
    f3["Recorded by"]
      v3["Stewart Culin, 1898 and 1907"]
    s["Rules"]
      sv["Rules recorded by Culin"]
```

| | |
| --- | --- |
| People | Kiowa |
| Board | Forty stones round the ahl stone, with two creeks |
| Throws | Four staves, one marked as the sahe |
| Recorded by | Stewart Culin, 1898 and 1907 |

## The placard

Zohn Ahl (in Kiowa, tsòñ:áugyà) was played by the Kiowa people on a blanket or a cotton cloth. Forty stones were laid in a circle, in four tens, and a flat stone, the ahl stone, was set in the middle: each player threw a handful of four staves down hard against it, and counted how they fell.

The staves were split sticks of willow or elm, round on one side and flat on the other; three were marked on the flat side in red, and the fourth, the sahe, in blue, black or green. Two gaps across the circle were creeks, and a marker that landed at the near bank fell in and went back to the start; the other two gaps were dry branches, and meant nothing. The two sides' awls ran round in opposite ways, and an awl that landed on the other side's whipped it back. Counters changed hands with every fall and every whipping, and a side that won them all won the game.

Stewart Culin, of the University of Pennsylvania's museum and later the Brooklyn Museum, described the game in Chess and Playing-Cards (1898) and in Games of the North American Indians (1907), his survey of games across the continent. Games of this kind, a circle of counting places and thrown staves, were played by many peoples of the Plains and the Southwest, and Zohn Ahl is often given as the example of them all.

> The blanket, stones and staves are drawn for the hall from Culin's description, not copied from a Kiowa board. The game as the Kiowa play and remember it may differ from Culin's account; the Kiowa Tribe is the authority on its own games.

## A turn

```mermaid
flowchart TD
    S(["Both awls beside the same creek, going opposite ways; the counters shared out"]) --> T["Throw the four staves: none flat counts 10; with the sahe flat, one, two, three or four count 1, 2, 3 or 6"]
    T --> M["Move your awl that many stones"]
    M --> C{"Round past your 40th stone?"}
    C -->|yes| G["Take a counter, and go on round"] --> K
    C -->|no| K{"On your 20th or 40th stone?"}
    K -->|yes| F["You fall into the creek: back to the start, and give up a counter"] --> A
    K -->|no| W{"On the other awl's stone?"}
    W -->|yes| H["Whip it back to its start, and take a counter"] --> A
    W -->|no| A{"Someone out of counters?"}
    A -->|yes| E(["The side with them all wins"])
    A -->|no| R{"Threw 10, 6, or 1 or 3 with the sahe?"}
    R -->|yes| T
    R -->|no| N["The other side throws"] --> T
```

## The rules as played here

1. Forty stones lie in a circle, in four tens. A creek runs across the circle at two opposite gaps; the other two gaps are dry branches, and mean nothing. Both awls start beside the same creek: yours goes round to the left, the Scribe's to the right. Each side starts with half the counters.
2. Throw the four staves and count the flat, marked sides that land up: none counts 10, and one, two or three count as many. The fourth stave, the sahe, is marked in green: with it among the flat sides, one counts 1, two count 2, three count 3 and all four count 6. A throw of 10, 6, or a 1 or 3 with the sahe earns another throw.
3. Move your awl that many stones. Land on your 20th stone, at the near bank of the far creek, and you fall in: your awl goes back to the start and you give the other side a counter. The same if you land on your 40th stone, at the creek you started from. (The far bank, the other side's 20th, is safe.)
4. Land on the stone where the other side's awl stands and you whip it: it goes back to the start, and they give you a counter.
5. Go right round, past your 40th stone, and the other side gives you a counter; go on round with the rest of your throw.
6. Win all the counters to win the game.

**Source:** Zohn Ahl as Stewart Culin described it in Games of the North American Indians (1907), after Wikipedia: the board, the staves and their counts, falling in, whipping and the counters. How many counters there are was not fixed; the hall plays with eight or sixteen. Two players only (the Kiowa also played in teams).

### Rule choices

- **Zohn Ahl:** after Culin's account as Wikipedia gives it: forty stones in four tens, creeks at two opposite gaps and dry branches at the other two; four staves, none flat counting 10, one to three flat counting as many, and with the green sahe flat 1, 2, 3 or 6; 10, 6, and 1 or 3 with the sahe throw again. The two awls start at the same creek and go opposite ways; landing on your own 20th or 40th stone falls in (back to the start, a counter to the other side); landing on the other awl whips it back for a counter; going right round takes a counter. Win them all. How many counters there were is not fixed: eight or sixteen here. Two players only, not the teams the Kiowa also played in.

### Game

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| 8 counters | the default |
| 16 counters |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | No |
| Saved and resumed | No |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/zohnahl-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/zohnahl-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Method:** Nothing to choose: the throw moves your one counter. See [the Scribe](../scribe.md).

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** The Kiowa name tsòñ:áugyà; forty stones in four tens round the ahl stone; four staves of willow or elm, three marked red and the sahe blue, black or green; the throws and rethrows; falling in at one's own 20 and 40; whipping; counters won and lost; Culin's accounts of 1898 and 1907; Culin at the University of Pennsylvania's museum and the Brooklyn Museum **Source:** Wikipedia, Zohn Ahl (citing Culin 1898 and 1907, Bell, Parlett, Murray); Wikipedia, Stewart Culin

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/zohnahl.js`](../../src/rules/zohnahl.js) |
| Table presenter | [`src/hall/table-zohnahl.js`](../../src/hall/table-zohnahl.js) |
| 3D model | [`src/hall/build-zohnahl.js`](../../src/hall/build-zohnahl.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
