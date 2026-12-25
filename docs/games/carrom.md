<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Carrom

**Wing VI · Games of the World** · traditional · India · the striker

[← Teen Patti](teenpatti.md) · [All games](README.md) · [Dou Dizhu →](doudizhu.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Games of touch](README.md#games-of-touch) |
| Exhibit id | `carrom`: `[librarium_archives start="carrom"]` |
| Length | **One board** · To 25 points |

## At a glance

```mermaid
mindmap
  root(("Carrom"))
    f0["Players"]
      v0["Two, or four as partners"]
    f1["Pieces"]
      v1["Nine men a side, the queen, the striker"]
    f2["Board"]
      v2["74 cm square, with four pockets"]
    f3["Win"]
      v3["All nine in, and the queen covered"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two, or four as partners |
| Pieces | Nine men a side, the queen, the striker |
| Board | 74 cm square, with four pockets |
| Win | All nine in, and the queen covered |

## The placard

Carrom is billiards for a tabletop, with a finger for a cue. Each side flicks a heavy striker from between its base lines to send nine wooden men into the corner pockets. The red queen is worth three points, but only to a player who pockets a man of their own straight after her.

It comes from the Indian subcontinent, and nobody has shown when it began. State competitions were held in India in the early 20th century, and Sri Lanka was playing tournaments by 1935. The International Carrom Federation was formed at Chennai in 1988, and set down the laws used at this table.

A fine powder is dusted over the board so that the men glide. North America has a carrom of its own, developed around 1890 and sold in the form Henry L. Haskell gave it.

> The hall puts back the men that come out as dues, and leaves out the laws about hands, time and the umpire.

## A turn

```mermaid
flowchart TD
    S(["Your turn: flick the striker"]) --> T{"Did the striker go in?"}
    T -->|"yes"| D["One of your men comes out as a due, with any pocketed by this stroke"]
    T -->|"no"| Q{"Did the queen go in?"}
    Q -->|"yes"| V["Cover her with a man of your own, now or with your next stroke"] --> S
    Q -->|"no"| P{"Did a man of your own go in?"}
    D --> P
    P -->|"yes"| L{"Was it your ninth?"}
    P -->|"no"| N["The other side"] --> S
    L -->|"no"| S
    L -->|"yes, and the queen is covered"| W(["You win the board"])
    L -->|"yes, but she is still on the board"| Z(["You lose the board"])
```

## The rules as played here

1. Flick the striker from between your two base lines to send the men into the corner pockets. The side with the white men breaks; you have them first. Nine men are yours, nine the other side's, and the red queen is for either.
2. Pocket a man of your own and you play again. Pocket none, and the turn passes. A man of the other side's that you pocket counts for them.
3. The queen may be pocketed once you have a man in. You must then cover her: pocket one of your own men in the same stroke or the next. If you do not, she goes back to the centre.
4. If the striker goes into a pocket, one of your men comes out as a due, with any of yours pocketed by that stroke. If you have none in, you owe it.
5. Whoever has all nine men in first wins the board, provided the queen has been covered. The winner scores one for each man the other side still has on the board, and three for covering the queen.
6. If you pocket your last man while the queen is still on the board, you lose the board and three points. If you pocket the other side's last man, you lose your own men still on the board and three more.
7. One board decides the game.

**Source:** The laws of the International Carrom Federation, as the Maharashtra Carrom Association prints them, for two. Left out: fouls of the hand, time limits and choosing where a due is put, which the hall does. The speed of the board and the wander of a shot are the hall's.

### Rule choices

- **Crokinole and Carrom:** the hall works each shot out as moving discs, in steps of at most five millimetres, with sizes and weights from the published laws. How quickly a board slows a disc, how much the pegs and cushions give and how far a finger strays are our choices, made so that a good shot is likely and never certain. Both are for two here; four can play them as partners. At Crokinole the rules are the World Championship's, and the length of a game is chosen. At Carrom the laws about hands, time and the umpire are left out, the hall chooses where a due is put, and a board of three hundred strokes is stopped.

### Length

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| One board | the default |
| To 25 points |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/carrom-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/carrom-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe lines each of its men up with each pocket and works back to where the striker must stand, then tries the best few again with a shaking finger. A man behind its own base line it goes for off the cushions. Sharp's finger is as steady as yours; Gentle's shakes most.

## Sources

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/discs.js`](../../src/rules/discs.js) |
| Table presenter | [`src/hall/table-discs.js`](../../src/hall/table-discs.js) |
| 3D model | [`src/hall/build-discs.js`](../../src/hall/build-discs.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
