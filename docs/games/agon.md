<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Agon

**Wing V · The Modern Board Game** · 1842 CE · London · the Queen's Guards

[← Mahjong](mahjong.md) · [All games](README.md) · [The Mansion of Happiness →](mansion.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Rules survive in print |
| How we know them | Survive in print |
| Family | [Alignment, connection and blocking](README.md#alignment-connection-and-blocking) |
| Exhibit id | `agon`: `[librarium_archives start="agon"]` |
| Opening | **Set out at the edge** · Place the guards |

## At a glance

```mermaid
mindmap
  root(("Agon (the Queen's Guards)"))
    f0["Players"]
      v0["Two"]
    f1["Board"]
      v1["91 hexagons in rings"]
    f2["Pieces"]
      v2["A queen and six guards each"]
    f3["Beware"]
      v3["Closing the ring without your queen"]
    s["Rules"]
      sv["Rules survive in print"]
```

| | |
| --- | --- |
| Players | Two |
| Board | 91 hexagons in rings |
| Pieces | A queen and six guards each |
| Beware | Closing the ring without your queen |

## The placard

Ninety-one hexagons, a queen and six guards for each side, and one aim: your queen on the throne in the middle with her guards all round her. Nothing ever moves outwards, except a captured piece, which goes back to the edge to begin again.

Many books say that Agon was played in France in the 1780s, on the strength of a gaming table by the Paris firm of Adam Vaugeois. The historian Adrian Seville, who owns such a table, dates it to 1812 at the earliest. The first account of the game itself is a pamphlet printed in London in 1842. It names no inventor, but tells the reader to write to a Mr Peacock, and Edward Copisarow has found him: Anthony Peacock, who taught mathematics at the East London Mechanics' Institution.

That makes it the first modern game known on a board of hexagons, a hundred years before Hex, a few tables along, and all the war games that came after.

## A turn

```mermaid
flowchart TD
    S(["Your turn"]) --> C{"Is a piece of yours captured?"}
    C -->|yes| B["Put one back: the queen first, anywhere; a guard at the edge"] --> K
    C -->|no| M["Move one piece one step, inwards or round its ring"] --> K{"An enemy between two of yours, in line?"}
    K -->|yes| T["It is captured"] --> W
    K -->|no| W{"Your six guards round the throne?"}
    W -->|"yes, and your queen on it"| X(["You win"])
    W -->|"yes, but no queen"| L(["You lose"])
    W -->|no| O["The other player's turn"] --> S
```

## The rules as played here

1. You have a white queen and six guards; the Scribe has the red. The aim is to stand your queen on the throne, in the middle, with all six of your guards round her.
2. Each turn, move one piece one step to an empty hexagon, inwards or sideways round its ring, never outwards. Only a queen may step onto the throne.
3. A piece is captured when two enemy pieces stand on opposite sides of it, all three in a straight line. You may not move a piece of your own into such a place.
4. A captured piece is not lost, but its owner must spend a turn putting it back: a guard on any empty hexagon of the outer ring, a queen on any empty hexagon at all. If several are captured they come back one a turn, the queen first.
5. If your six guards surround the throne and your queen is not on it, you lose at once, for then nobody could ever finish.
6. Under Options you can start with the queens alone and place the guards by turns, anywhere but the throne, as the first rules also allowed. House rule: the game is drawn after forty turns each with nobody moving inwards and nobody captured, or after a hundred and twenty turns each. A side with no move passes.

**Source:** Agon, or the Queen's Guards, first printed by Thomas Sherwin in London in 1842, as described by Wikipedia and Tabletop Gaming magazine (2021). The starting places are as the Ludii project records them. That a piece put back can itself make a capture, and the draw, are the hall's readings.

### Rule choices

- **Agon:** the starting places are as the Ludii project records them, and match the picture CSIRO's magazine prints. A captured queen may go back to any empty hexagon, as in the oldest accounts; some later books let the opponent choose. A piece put back can itself capture. The draws, after forty idle turns each or a hundred and twenty in all, are the hall's.

### Opening

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Set out at the edge | the default |
| Place the guards |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/agon-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/agon-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe counts the steps its queen and guards still have to go, each guard towards the place it is best put to fill. When an enemy guard holds one of those places it sends a guard round behind it, to capture it against its own queen. It looks a few turns ahead, and further at Sharp. Gentle plays one move in four without thinking.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** the 1842 pamphlet printed by Thomas Sherwin; no inventor named; "Mr Peacock", found by Edward Copisarow to be Anthony Peacock of the East London Mechanics' Institution; the table by Adam Vaugeois, dated by Adrian Seville to 1812 at the earliest; the first modern game on hexagons **Source:** Tabletop Gaming magazine, January 2021, "Tabletop Time Machine"

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/boards.js`](../../src/rules/boards.js) |
| Table presenter | [`src/hall/table-boards.js`](../../src/hall/table-boards.js) |
| 3D model | [`src/hall/build-boards.js`](../../src/hall/build-boards.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
