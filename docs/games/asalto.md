<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Asalto

**Wing IV · Printed Boards and Parlour Tables** · 19th century CE · Germany · the siege game

[← Old Maid](oldmaid.md) · [All games](README.md) · [Écarté →](ecarte.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Rules survive in print |
| How we know them | Survive in print |
| Family | [Hunt and tafl games](README.md#hunt-and-tafl-games) |
| Exhibit id | `asalto`: `[librarium_archives start="asalto"]` |
| Missed captures | **Officers must take** · Officers may be huffed |

## At a glance

```mermaid
mindmap
  root(("Asalto"))
    f0["Players"]
      v0["Two, with unequal sides"]
    f1["Pieces"]
      v1["24 soldiers against 2 officers"]
    f2["Soldiers win"]
      v2["By filling the fortress"]
    f3["Also called"]
      v3["Assault, Siege, German Tactics"]
    s["Rules"]
      sv["Rules survive in print"]
```

| | |
| --- | --- |
| Players | Two, with unequal sides |
| Pieces | 24 soldiers against 2 officers |
| Soldiers win | By filling the fortress |
| Also called | Assault, Siege, German Tactics |

## The placard

Take the board of Fox and Geese, turn one arm of the cross into a fortress, and put two officers in it. Outside stand twenty-four soldiers, who can only go forward and cannot take. The officers can take as fast as they can jump, but they cannot be everywhere.

It seems to have begun in Germany around 1800, and German printers sold it all over Europe in boxes with the title in three or four languages and a battle on the lid. The battle changed with the news: Sebastopol in the 1850s, Ladysmith in the Boer War. In Britain it was German Tactics, and then Officers and Sepoys, after the Indian rising of 1857.

In the old rule, an officer that missed a capture was huffed, taken off the board. You can play it that way under Options. The red lines are the ones a soldier may not use.

## A turn

```mermaid
flowchart TD
    S(["Your soldiers move first"]) --> G["A soldier steps towards the fortress"]
    G --> P{"Nine points filled, or both officers shut in?"}
    P -->|yes| SW(["The soldiers win"])
    P -->|no| F{"Can an officer take?"}
    F -->|"yes: it must"| J["It jumps, and may keep jumping"] --> T
    F -->|no| M["An officer moves along any line"] --> T{"Fewer than nine soldiers, or none can move?"}
    T -->|yes| OW(["The officers win"])
    T -->|no| G
```

## The rules as played here

1. You lead the twenty-four soldiers and move first. The Scribe has two officers, who hold the fortress: the nine points of the far arm.
2. Each turn, move one piece along a line to the next empty point. A soldier may only move towards the fortress, straight ahead or slantwise. On the top line of the two side arms, where there is nothing ahead, it may move sideways, inwards.
3. An officer may move any way along the lines. It takes a soldier by jumping it, in a straight line, to the empty point just beyond, and may go on jumping in the same turn, turning as it likes between jumps. Soldiers cannot take.
4. If an officer can take, one of them must. In the old rule, an officer that missed a capture was huffed, taken off the board: choose that under Options.
5. The soldiers win by filling all nine points of the fortress, by shutting the officers in so that neither can move, or by getting rid of both. The officers win when fewer than nine soldiers are left, or when no soldier can move.

**Source:** The German form with the restricted lines, as the 19th-century boards print them, after H. J. R. Murray (1951), Wikipedia and Dave Porges. The rebels move first in some accounts and the officers in others. Players put the officers anywhere in the fortress; the hall always sets them on the same two points.

### Rule choices

- **Asalto:** the German form, in which soldiers may not use the level lines except at the top of the side arms (the red lines on the board). The officers always begin on the same two points, where players may choose. An officer must take when it can; the old penalty, the huff, is under Options. Accounts differ on who moves first; here the soldiers do.

### Missed captures

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Officers must take | the default |
| Officers may be huffed |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/asalto-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/asalto-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe looks ahead, further the longer it is given to think. For the soldiers it counts men, ground gained and points held in the fortress. For the officers it counts soldiers taken, and how many stand where they could be. The officers have the easier side: with the Scribe at Fair on both, they won 45 games in 60. Take the soldiers for a challenge.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** a 19th-century German siege game, made in Germany for sale across Europe, with titles in several languages and scenes of war on the box **Source:** Princeton University Library, digital collections
- **Claims:** earliest mentions by name in Germany in the late 18th century **Source:** Board and Pieces, Asalto
- **Claims:** Sebastopol and Ladysmith on the boxes; German Tactics; Officers and Sepoys after 1857; the huff **Source:** University of Waterloo, Elliott Avedon Museum; Mats Winther; Wikipedia, Asalto
- **Claims:** the lines a soldier may not use; the officers win at eight soldiers left **Source:** Dave Porges, Assault

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/boards.js`](../../src/rules/boards.js) |
| Table presenter | [`src/hall/table-boards.js`](../../src/hall/table-boards.js) |
| 3D model | [`src/hall/build-boards.js`](../../src/hall/build-boards.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
