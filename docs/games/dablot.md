<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Dablot Prejjesne

**Wing VI · Games of the World** · recorded in 1921 · Sápmi · Frostviken

[← Toguz Korgool](toguz.md) · [All games](README.md) · [Sáhkku →](sahkku.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Rules survive in print |
| How we know them | Survive in print; revived since 2018 |
| Family | [Capture games](README.md#capture-games) |
| Exhibit id | `dablot`: `[librarium_archives start="dablot"]` |
| Goal | **Take the king to win** · Take everyone · Take everyone; taking is a choice |

## At a glance

```mermaid
mindmap
  root(("Dablot Prejjesne"))
    f0["Board"]
      v0["Thirty squares, 72 points"]
    f1["Each side"]
      v1["28 soldiers, a prince, a king"]
    f2["Takes"]
      v2["Only its equals and those below"]
    f3["Name"]
      v3["From the Latin tabula, a board"]
    s["Rules"]
      sv["Rules survive in print"]
```

| | |
| --- | --- |
| Board | Thirty squares, 72 points |
| Each side | 28 soldiers, a prince, a king |
| Takes | Only its equals and those below |
| Name | From the Latin tabula, a board |

## The placard

Dablot is a Sámi word for a board game, and this is the grandest of the family: two armies of thirty on a plank scored with squares and diagonals. One side is the Sámi, with a king, a prince and twenty-eight soldiers. The other is the settled farmers: a landowner, his son and twenty-eight tenants.

It moves like draughts, with a difference that says a good deal. No piece is ever promoted, and nobody can take anyone above their own rank: a soldier cannot touch a prince, nor a prince a king.

Nils Keyland saw it at Frostviken, in the Swedish mountains, and published the rules in 1921, with drawings of a set carved in wood: yellow soldiers and red, the princes marked with two rings and the kings with three. Smaller boards were used elsewhere in Sápmi, some with no prince. By 2010 the game was thought to have died out, but since 2018 a network of players in Norway has been making sets for it again.

> The set follows Keyland's description of the colours and rings. Taking the king to win is an agreement noted by Wiklund in 1892, for a smaller board. The longer game can be chosen.

## A turn

```mermaid
flowchart TD
    S(["Your turn"]) --> C{"Can one of your pieces jump an equal, or a piece below it?"}
    C -->|"no"| M["Move a piece one step along a line, any way"]
    C -->|"yes"| J["Jump it to the empty point beyond"]
    J --> A{"Can the same piece jump again?"}
    A -->|"yes, and you want to"| J
    A -->|"no, or stop here"| K{"Was the king taken?"}
    K -->|"yes, and that is the goal"| W(["You win"])
    K -->|"no, or take everyone"| E{"Has the other side a piece that can move?"}
    M --> E
    E -->|"yes"| O["The other side"] --> S
    E -->|"no"| W
```

## The rules as played here

1. You lead the Sámi and the Scribe leads the farmers. Each side has twenty-eight soldiers, a prince and a king; the farmers' prince and king are the landowner's son and the landowner. You move first.
2. Every piece moves alike: one step along a line to the next empty point, in any direction.
3. Take an enemy next to you by jumping over it, along a line, to the empty point just beyond. You may go on jumping with the same piece, in any direction, and stop when you like.
4. A piece can take only its equals and those below it. The king takes anything. The prince takes princes and soldiers. A soldier takes only soldiers.
5. If you can take, you must, but you may choose which piece takes and how far it goes.
6. Take the landowner to win, and guard your own king. A side left with no move loses. Fifty moves each without a capture are a draw.

**Source:** Dablot prejjesne as Nils Keyland wrote it down at Frostviken in 1921, after Peter Michaelsen (2010) and the Ludii game database. Keyland has every piece taken, and taking is a choice; today it is usually compulsory. That taking the king may win, by agreement, is from Wiklund (1892), who had it for a smaller board. You can choose among them. His single combat between two last pieces is left out.

### Rule choices

- **Dablot Prejjesne:** Keyland's board and set from Frostviken: thirty squares with both diagonals, 72 points, twenty-eight soldiers, a prince and a king a side. No piece may take one above its own rank, and nobody is promoted. Three goals: take the king (an agreement Wiklund noted in 1892, and the default, for a board of 41 points, and the default here, since the long game is often drawn), take everyone, or take everyone with taking a choice, as Keyland has it. Fifty moves each without a capture is our rule. Keyland's single combat between two last pieces is left out.

### Goal

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Take the king to win | the default |
| Take everyone |  |
| Take everyone; taking is a choice |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/dablot-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/dablot-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe looks ahead, further the longer it is given to think. It counts the pieces by rank, those it could take next, and how well its men keep together. When one side has the better of it and the board has thinned out, it hunts the pieces that are left. Gentle now and then moves a piece at random.

## Sources

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/north.js`](../../src/rules/north.js) |
| Table presenter | [`src/hall/table-north.js`](../../src/hall/table-north.js) |
| 3D model | [`src/hall/build-north.js`](../../src/hall/build-north.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
