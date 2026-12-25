<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Salvo

**Wing V · The Modern Board Game** · 1931 CE · United States, from an older game on paper

[← Contract Bridge](bridge.md) · [All games](README.md) · [Crazy Eights →](eights.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Rules survive in print |
| How we know them | Survive in print |
| Family | [Hidden positions](README.md#hidden-positions) |
| Exhibit id | `salvo`: `[librarium_archives start="salvo"]` |

## At a glance

```mermaid
mindmap
  root(("Salvo"))
    f0["Sea"]
      v0["10 × 10 squares, A to J and 1 to 10"]
    f1["Fleet"]
      v1["Nine ships, 20 squares"]
    f2["Salvo"]
      v2["One shot for each ship afloat"]
    f3["Descendant"]
      v3["Battleship (1967)"]
    s["Rules"]
      sv["Rules survive in print"]
```

| | |
| --- | --- |
| Sea | 10 × 10 squares, A to J and 1 to 10 |
| Fleet | Nine ships, 20 squares |
| Salvo | One shot for each ship afloat |
| Descendant | Battleship (1967) |

## The placard

Long before it came in a box, this was a game for two people with a pencil each and a sheet of squared paper. It is thought to date from the First World War, and Russian officers are said to have played it even earlier. Each player draws a secret fleet on one grid and fires at the other player's on another, calling squares like map references: "G6!" "Miss."

In 1931 the Starex company sold it in the United States as Salvo, a pad of printed sheets, and others followed: Strathmore's Combat, Milton Bradley's Broadsides, a Salvo from Skill-Test Games of South Bend, Indiana, in 1942. In the salvo rule that gave the game its name, you fire one shot for every ship you still have afloat, so every ship lost weakens your next broadside.

In 1967 Milton Bradley made it Battleship, with plastic pegboards and little ships, and the paper game became the plastic one most people know. It has been an electronic game, a computer game and a film since. The pencil and paper still work.

> The sheet is drawn for the hall in the manner of the old pads, not copied from any one. The fleet of nine ships follows the University of Waterloo's Elliott Avedon Museum. Each shot is answered at once and a hit names its ship, and a round always ends with both sides' salvos: those are the hall's rules. Turn off Finish the round under Options for the stricter game, where the first to sink the whole fleet wins.

## A turn

```mermaid
flowchart TD
    S(["Each side's fleet of nine ships set out in secret on its own sea"]) --> R["A round begins: count your ships afloat"]
    R --> F["Fire that many shots at the other sea, one square at a time"]
    F --> A{"Hit?"}
    A -->|"no"| M["A miss"]
    A -->|"yes"| H["A hit, naming the ship; sunk when every square is hit"]
    M --> L{"Shots left?"}
    H --> L
    L -->|yes| F
    L -->|no| O["The other side fires its salvo"]
    O --> E{"A fleet all sunk?"}
    E -->|no| R
    E -->|"one"| W(["The side still afloat wins"])
    E -->|"both, in one round"| D(["A draw"])
```

## The rules as played here

1. Each side has a sea of 10 × 10 squares, rows A to J and columns 1 to 10, and a fleet of nine ships: a battleship of 4 squares, two cruisers of 3, four destroyers of 2 and two submarines of 1. Ships lie straight along a row or a column, and never touch, not even at a corner.
2. First set out your fleet: press Another arrangement until you like it, then Ready. The Scribe sets out its own in secret.
3. Then take turns to fire a salvo: one shot for every ship you had afloat when the round began, so nine at first. You fire first in each round, then the Scribe. Fire each shot by choosing a square of the Scribe's sea, on the sheet across the table.
4. Each shot is answered at once: a miss, or a hit, which names the ship struck. When every square of a ship has been hit, it is sunk.
5. Sink the whole fleet to win. If you sink the last ship, the Scribe still fires the rest of the round: sink your last ship too and it is a draw. With Finish the round off (under Options), each salvo counts the ships afloat as it begins, and the first to sink the whole fleet wins at once.

**Source:** Salvo as the paper pads of the 1930s and 1940s played it, after Wikipedia and the University of Waterloo's Elliott Avedon Museum, whose fleet of nine ships this is. That each shot is answered at once, and that a hit names its ship, are the hall's choices: some players told only how many shots of a salvo had hit.

### Rule choices

- **Salvo** is the pencil-and-paper game the pads of the 1930s and 1940s printed: a 10 × 10 sea for each player, rows A to J and columns 1 to 10, and the fleet of nine ships the University of Waterloo's Elliott Avedon Museum gives (a battleship of 4, two cruisers of 3, four destroyers of 2 and two submarines of 1), laid straight and never touching, not even at a corner. A salvo is one shot for each ship afloat when the round began, so the second player fires the round out even after losing its last ship, and both fleets sunk in one round is a draw (without that, the first to fire won three games in four between Scribes). Finish the round can be turned off under Options, for the stricter game where each salvo counts the ships afloat as it begins and the first to sink the whole fleet wins. Each shot is answered at once and a hit names the ship it struck, which some players did not tell; you set out your fleet by drawing arrangements rather than square by square. The Scribe at Fair and Sharp finishes a ship it has hit before hunting again, since each ship sunk is a shot fewer for you.

### Rules you can turn on or off

Each is a button under Options. Changing one restarts the game.

| Rule | Default |
| --- | --- |
| Finish the round | on |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/salvo-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/salvo-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Games with hidden cards and tiles:** Knows only its own shots: the misses, the hits and the ship each struck, the ships sunk and the empty squares round them. A ship hit but not sunk is finished first, along its line once two squares are known, since each ship sunk is a shot fewer for you. Otherwise Fair counts, for every open square, the ways the ships still afloat could lie over it, and fires at the most likely; Sharp draws a hundred or more whole fleets that agree with everything it has seen and fires where most of them have a ship. Gentle fires at random, but follows up a hit.

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 59% | 57% | 400 and 200 games, seats swapped; the first player's salvo would win three games in four, so a round always ends with both salvos |

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** a pencil-and-paper game thought to date from the First World War, Russian officers said to have played it earlier; sold as Salvo by the Starex company in 1931; Strathmore's Combat and Milton Bradley's Broadsides among the pads that followed; a Salvo from Skill-Test Games of South Bend, Indiana, 1942; one shot for each ship afloat; Milton Bradley's plastic Battleship of 1967; the fleet of nine ships **Source:** Wikipedia, Battleship (game); The Strong National Museum of Play (object 115.3154); University of Waterloo, Elliott Avedon Museum

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/salvo.js`](../../src/rules/salvo.js) |
| Table presenter | [`src/hall/table-salvo.js`](../../src/hall/table-salvo.js) |
| 3D model | [`src/hall/build-salvo.js`](../../src/hall/build-salvo.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
