<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Hare and Hounds

**Wing IV · Printed Boards and Parlour Tables** · 1886 CE · France · le jeu militaire

[← Baccarat](baccarat.md) · [All games](README.md) · [Ludo →](ludo.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Rules survive in print |
| How we know them | Survive in print |
| Family | [Hunt and tafl games](README.md#hunt-and-tafl-games) |
| Exhibit id | `hares`: `[librarium_archives start="hares"]` |
| Side | **You run the hounds** · You are the hare |

## At a glance

```mermaid
mindmap
  root(("Hare and Hounds"))
    f0["Board"]
      v0["Eleven points, twenty-two lines"]
    f1["Sides"]
      v1["Three hounds, one hare"]
    f2["Hounds win"]
      v2["Hemming the hare in"]
    f3["Hare wins"]
      v3["Getting past them all"]
    s["Rules"]
      sv["Rules survive in print"]
```

| | |
| --- | --- |
| Board | Eleven points, twenty-two lines |
| Sides | Three hounds, one hare |
| Hounds win | Hemming the hare in |
| Hare wins | Getting past them all |

## The placard

Three hounds, one hare, eleven points. The hounds can only go forwards, so a careless one is out of the hunt for good; the hare needs just one gap. In France it was the Military Game: the officers' own journal wrote about it in August 1886, as a lesson in how three brigades might cut an army off.

The next year the mathematician Édouard Lucas took it up in the magazine La Nature. He credited the design to Louis Dyen, a retired officer, and claimed that the side with three could always win within twelve moves. In 2021 a computer went through every line of play and agreed.

The idea is older than that. Hare games on several boards were played in Scandinavia and the Baltic, and some old boards of the same kind may be medieval, though nobody knows the rules that went with them.

> Lucas has a tower for each hound and an army corps for the hare. The animals here are the hall's.

## A turn

```mermaid
flowchart TD
    S(["The hounds move first"]) --> H["Move one hound along a line, forwards or sideways"]
    H --> B{"Can the hare move?"}
    B -->|"no"| W(["The hounds win"])
    B -->|"yes"| T{"Ten hound moves without going forwards?"}
    T -->|"yes"| X(["The hare wins"])
    T -->|"no"| R["Move the hare along a line, any way"]
    R --> P{"Is any hound still behind the hare?"}
    P -->|"no"| X
    P -->|"yes"| H
```

## The rules as played here

1. You run the three hounds and the Scribe is the hare. You can swap sides above. The hounds start at one end and move first; the hare starts at the other.
2. On a turn, move one piece along a line to the next empty point. Nothing is ever taken.
3. The hounds go forwards, slanting or straight, or sideways, but never back. The hare goes any way.
4. The hounds win by hemming the hare in, so that it cannot move.
5. The hare wins by getting level with the last of the hounds, or past it, so that none is left behind it. It also wins if the hounds make ten moves in a row without one going forwards.

**Source:** The French Military Game as Édouard Lucas described it in La Nature in 1887, after the Digital Ludeme Project's study of 2021. Lucas gives the hounds a number of moves agreed beforehand; the limit of ten without an advance is the usual one today.

### Side

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| You run the hounds | the default |
| You are the hare |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/hares-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/hares-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The board is small enough to work out completely, and Sharp has: as the hounds it always wins, and as the hare it wins if you let a hound slip once. Fair makes a chance move about one time in six, Gentle one in two.

## Sources

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/north.js`](../../src/rules/north.js) |
| Table presenter | [`src/hall/table-north.js`](../../src/hall/table-north.js) |
| 3D model | [`src/hall/build-north.js`](../../src/hall/build-north.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
