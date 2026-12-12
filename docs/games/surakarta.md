<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Surakarta

**Wing VI · Games of the World** · first published in 1970 · Java, Indonesia

[← Kōnane](konane.md) · [All games](README.md) · [Yut Nori →](yut.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Rules in print since 1970 |
| How we know them | Survive in print |
| Family | [Capture games](README.md#capture-games) |
| Exhibit id | `surakarta`: `[librarium_archives start="surakarta"]` |

## At a glance

```mermaid
mindmap
  root(("Surakarta"))
    f0["Board"]
      v0["6 × 6 points, eight corner loops"]
    f1["Pieces"]
      v1["12 shells against 12 pebbles"]
    f2["Win"]
      v2["Take all twelve"]
    s["Rules"]
      sv["Rules in print since 1970"]
```

| | |
| --- | --- |
| Board | 6 × 6 points, eight corner loops |
| Pieces | 12 shells against 12 pebbles |
| Win | Take all twelve |

## The placard

Surakarta is a game of capture from Java, named after the city of Surakarta, or Solo, in Central Java. On Java it goes by plain names, permainan, "the game", or dam-daman, and it was played with shells against pebbles on lines drawn in the sand. Little more is known of its history.

Its board is a grid of 6 by 6 points whose inner and outer lines are joined at the corners by eight loops. A piece steps one point in any direction, but it captures only by running along a circuit and round at least one loop to strike a piece at the far end, so an attack can come from across the board.

The game reached print in France in 1970, and the American game designer Sid Sackson later wrote it up as Roundabouts. The first to take all twelve of the other side's pieces wins.

## A turn

```mermaid
flowchart TD
    S(["Twelve pieces each on the two rows nearest; you move first"]) --> M{"A capture you want to make?"}
    M -->|no| P["Step one point, any of eight ways, to an empty point"]
    M -->|yes| C["Run a piece along a circuit: lines and corner loops of one colour, over empty points"]
    C --> L{"Went round a loop, and met an enemy piece?"}
    L -->|yes| T["Take it, and stand in its place"]
    L -->|no| M
    P --> E
    T --> E{"The other side has a piece left?"}
    E -->|no| W(["You win"])
    E -->|yes| Q{"Forty moves each without a capture?"}
    Q -->|yes| K(["More pieces left wins"])
    Q -->|no| N["The other side moves"] --> M
```

## The rules as played here

1. The board is a grid of 6 by 6 points. You have twelve pale pieces on the two rows nearest you; the Scribe has twelve dark ones on the far two. You move first.
2. A move is one step in any of the eight directions, along a line or diagonally, to an empty neighbouring point.
3. Captures travel the circuits. Each circuit runs along two rows and two columns and round the loops at the corners: the small loops join the inner lines, the large loops the outer ones. A capturing piece sets off along a circuit through its own point, either way, and runs along it over empty points (even its own, and even the same point twice) until it meets a piece. If that piece is the Scribe's and the run went round at least one loop, the piece is taken and yours stands in its place.
4. A run may not jump over any piece, and a capture is never forced.
5. Take all twelve of the Scribe's pieces to win. If 40 moves each pass with no capture, the game is called: whoever has more pieces left wins, and the same number is a draw.

**Source:** The rules as first published in France in 1970 and given by R. C. Bell and others since. A game that stalls is called by agreement, the side with more pieces winning; the 40 moves each without a capture that call it here are our choice.

### Rule choices

- **Surakarta:** the rules as published in 1970: a step to any of the eight neighbouring points, or a capture that runs along a circuit, round at least one corner loop, over empty points only (a point may be passed twice; that the capturing piece's own starting point counts as empty is our reading, as the sources do not say), to an enemy piece. Capturing is never forced. Take all twelve to win. The traditional end by agreement, when play stalls, is here forty moves each without a capture, and more pieces wins (house rule).

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/surakarta-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/surakarta-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Method:** Shared search: negamax with alpha-beta; captures played out at the leaves; iterative deepening; time budget per level. See [the Scribe](../scribe.md).

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 10–0 | 9–3 | 10 and 12, colours swapped |

**Game by game:** Pieces count most; then the captures each side has ready (the side to move can make its own at once, so the other side's count more against it). Captures are tried first and played out at the end of the search

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** named after the city in Central Java; called *permainan*, "the game", or *dam-daman*; shells against pebbles on lines drawn in the sand; little known of its history; first published in France in 1970; Sid Sackson's name for it, Roundabouts (*The Book of Classic Board Games*); twelve a side; captures round at least one of eight corner loops, optional **Source:** Wikipedia, Surakarta (game), after Gering (2003)

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/surakarta.js`](../../src/rules/surakarta.js) |
| Table presenter | [`src/hall/table-surakarta.js`](../../src/hall/table-surakarta.js) |
| 3D model | [`src/hall/build-surakarta.js`](../../src/hall/build-surakarta.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
