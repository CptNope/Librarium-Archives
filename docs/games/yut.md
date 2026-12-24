<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Yut Nori

**Wing VI · Games of the World** · traditional · Korea

[← Surakarta](surakarta.md) · [All games](README.md) · [Janggi →](janggi.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 2 or 4 players |
| Rules | Still played |
| How we know them | Still played |
| Family | [Race games](README.md#race-games) |
| Exhibit id | `yut`: `[librarium_archives start="yut"]` |

## At a glance

```mermaid
mindmap
  root(("Yut Nori"))
    f0["Sticks"]
      v0["Four, flat on one side"]
    f1["Board"]
      v1["29 stations"]
    f2["Pieces"]
      v2["Four each, which can travel stacked"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Sticks | Four, flat on one side |
| Board | 29 stations |
| Pieces | Four each, which can travel stacked |

## The placard

Yut nori is the Korean family game of the New Year, played at Seollal and at the first full moon. Instead of dice, players throw four sticks, flat on one side and round on the other, and count the flat sides that land up: do (a pig, one step), gae (a dog, two), geol (a sheep, three), yut (a cow, four) and mo (a horse, five).

Each side races four pieces round a board of 29 stations, taking shortcuts across the middle from the corners. Pieces of one side can travel stacked, landing on an enemy sends it home, and a yut or a mo earns another throw. Its origin is uncertain; it is often traced to the Three Kingdoms period.

## A turn

```mermaid
flowchart TD
    S(["Your turn"]) --> T["Throw: Four, flat on one side"]
    T --> M{"A legal move?"}
    M -->|no| N
    M -->|yes| C["Pick a piece; where it would land is ringed"]
    C --> V["Move it"]
    V --> X
    X{"All four pieces home (at four, your team's)?"}
    X -->|yes| E(["You win"])
    X -->|no| N["Each other player in turn, the Scribe or a friend, throws and moves the same way"] --> S
```

## The rules as played here

1. Throw the four sticks and count the flat sides that land up: one is do (1 step), two gae (2), three geol (3), four yut (4), and none is mo (5).
2. Enter a new piece or move one already on the board, anticlockwise from the start corner near you on the right.
3. A piece that starts its move on a corner or on the centre takes the shortcut across the board instead.
4. Land on your own piece and they stack, moving together from then on. Land on the Scribe's and they all go back off the board.
5. Throwing yut or mo, or capturing, earns another throw. A piece goes home when it moves past the start corner. Bring all four home first to win.
6. Four can play in two teams (choose in Options), red against blue, the turn going from one team to the other. As in Korea, each team shares its four pieces: whoever throws moves any of them.

**Source:** Common modern rules for two sides. Each throw is moved at once rather than saved up, and there is no back-do.

### Rule choices

- **Yut Nori:** a piece that starts its move on a corner or the centre takes the shortcut; your own pieces stack and move together; a yut, a mo or a capture earns another throw. Each throw is moved at once rather than saved up, and there is no back-do. Four can play in two teams, red against blue; as in Korea, each team shares its four pieces.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Players at one screen | 2 or 4, chosen under Options; each seat beyond yours goes to the Scribe or to a friend |
| Online with friends | Yes, at a table of 2 or 4, on their own devices; the Scribe plays any seat no person takes (see [Online play](../online.md#choosing-how-many-sit-at-the-table)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | No |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/yut-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/yut-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Method:** Rules of thumb: scored moves for dice games; Mehen, two throws ahead at Sharp; Liubo, two throws ahead at Sharp; Faro, as a punter beside you; Bell and Hammer, bidding up to each card's sampled worth; Generala, keeping the dice worked out exactly over every throw; Shut the Box, the exact score to expect from every set of tiles; Pig, the exact chance of winning from every position. See [the Scribe](../scribe.md).

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| about 55% |  | hundreds |

**Game by game (Yut Nori, Pachisi):** Progress, captures, safety, and castles in Pachisi

## Sources

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/yut-nori.js`](../../src/rules/yut-nori.js) |
| Table presenter | [`src/hall/table-yut.js`](../../src/hall/table-yut.js) |
| 3D model | [`src/hall/build-games-of-the-world.js`](../../src/hall/build-games-of-the-world.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
