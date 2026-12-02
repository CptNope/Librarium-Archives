<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# L'Attaque

**Wing V · The Modern Board Game** · 1909 CE · France, then Britain

[← The Landlord's Game](landlord.md) · [All games](README.md) · [Gin Rummy →](gin.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Rules survive in print |
| How we know them | Survive in print |
| Family | [The chess family](README.md#the-chess-family) |
| Exhibit id | `lattaque`: `[librarium_archives start="lattaque"]` |

## At a glance

```mermaid
mindmap
  root(("L'Attaque"))
    f0["Patent"]
      v0["France, filed 1908, granted 1909"]
    f1["Inventor"]
      v1["Hermance Edan"]
    f2["Board"]
      v2["9 × 10 squares, with three lakes"]
    f3["Descendant"]
      v3["Stratego (1946)"]
    s["Rules"]
      sv["Rules survive in print"]
```

| | |
| --- | --- |
| Patent | France, filed 1908, granted 1909 |
| Inventor | Hermance Edan |
| Board | 9 × 10 squares, with three lakes |
| Descendant | Stratego (1946) |

## The placard

Hermance Edan filed a French patent on 26 November 1908 for a "jeu de bataille avec pièces mobiles sur damier", a battle game with moving pieces on a chequered board, and it was granted in 1909. The historian Thierry Depaulis traces it to a game Edan had worked out in the 1880s. From 1910 the firm Au Jeu Retrouvé sold it as L'Attaque, and it reached Britain before the First World War.

Its idea was new to Western board games: each side sees only its own ranks. A piece is shown only when it fights, so a player bluffs, probes with Scouts and remembers what every fight revealed. The armies are those of the Belle Époque, from a Commander-in-chief down to sergeants, with sappers who clear mines and a spy who alone can take the commander.

In 1925 H. P. Gibson & Sons of London bought the rights and sold it for some fifty years, first as L'Attaque and later as The Attack; their Tri-tactics of 1932 joined it to its sea and air cousins, Dover Patrol and Aviation. Stratego, first published in the Netherlands in 1946, is very nearly the same game with more pieces. L'Attaque has been called a descendant of the Chinese animal game Jungle, in Wing VI, but R. C. Bell pointed out that Jungle was first published in the twentieth century, too late to be its parent.

> The pieces are painted for the hall, not copied from the printed figures, and where the lakes lie and the draw after 200 quiet moves are the hall's rules. With a friend at this screen, each army is shown only behind a hand-off screen.

## A turn

```mermaid
flowchart TD
    S(["Each army set out on its own four rows, ranks hidden; both say Ready"]) --> M["Move one piece a square, or run a Scout along a line"]
    M --> F{"Onto an enemy in front or beside?"}
    F -->|no| W
    F -->|yes| A["Both pieces are shown: the lower rank is taken, equal ranks both; Spy attacking takes the Commander-in-chief, a Mine takes all but a Sapper"]
    A --> G{"The Flag taken?"}
    G -->|yes| E(["That side wins"])
    G -->|no| W{"Can the other side move?"}
    W -->|no| E
    W -->|yes| Q{"200 moves without a capture?"}
    Q -->|yes| D(["A draw"])
    Q -->|no| N["The other side moves"] --> M
```

## The rules as played here

1. Each side has 36 pieces, and only its owner sees their ranks: a Commander-in-chief (10), a Brigadier General (9), two Colonels (8), two Commandants (7), four Captains (6), four Lieutenants (5), four Sergeants (4), four Sappers (3), eight Scouts (2), a Spy (1), a Flag and four Mines.
2. First set out your army on your four rows: click two of your pieces, or a piece and a square, to swap them, and press Ready. The blue army is set out in secret.
3. A piece moves one square forward, back or sideways, never into a lake. Scouts may also run any distance forward or sideways over empty squares. The Flag and the Mines never move.
4. Move onto an enemy piece in front of you or beside you to attack it (a Scout that wins stays where it stood). Both pieces are shown: the lower rank is taken, and equal ranks are both taken.
5. The Spy takes the Commander-in-chief, but only when the Spy attacks. A Mine takes any piece that attacks it, except a Sapper, who clears it. Scouts cannot take each other.
6. Take the enemy Flag, or leave the enemy no piece that can move, to win. After 200 moves without a capture the game is drawn.

**Source:** L'Attaque as Hermance Edan patented it and Gibsons sold it, after Wikipedia and a translation of the French rules: attacks only on the square in front or beside, Scouts that run forward or sideways and attack from where they stand, the Spy against the Commander-in-chief. Where the three lakes lie on the 9 × 10 board, and the draw after 200 quiet moves, are the hall's.

### Rule choices

- **L'Attaque** follows Hermance Edan's game as Gibsons sold it, after Wikipedia and a translation of the French rules: a 9 × 10 board with three lakes of two squares, 36 pieces a side (a Commander-in-chief, a Brigadier General, two Colonels, two Commandants, four each of Captains, Lieutenants, Sergeants and Sappers, eight Scouts, a Spy, the Flag and four Mines), set out on each side's four rows with the ranks hidden. A piece moves one square forward, back or sideways; Scouts may run any distance forward or sideways. A piece attacks only the square in front of it or beside it; both are shown, the lower rank is taken and equal ranks both; the Spy takes the Commander-in-chief when it attacks, a Mine takes any attacker but a Sapper, Scouts cannot take each other, and a Scout that wins stays where it stood. Take the Flag, or leave the other side nothing that moves. The board's lakes in columns two, five and eight, and the draw after 200 moves without a capture, are the hall's. With a friend at this screen each army is shown only behind a hand-off screen; online, the server sends each side the other army as backs until a fight shows them.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/lattaque-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/lattaque-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Games with hidden cards and tiles:** Sees only what you would: its own ranks, the pieces fights have shown, and which of your pieces have moved (and so are neither the Flag nor a Mine). It weighs an attack on an unknown piece by the chances of what it might be, from the pieces it has not yet seen, with a bonus for learning one; it walks each piece towards the nearest enemy piece it would expect to beat (a Sapper towards known Mines), keeps strong pieces away from known stronger ones, and avoids going round in circles. Sharp minds every threat to the piece it move

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 26–3, 1 draw | 12–11, 7 draws | 30 each, colours swapped; two cautious Scribes often lock each other out and draw by the quiet-move rule |

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** Hermance Edan's French patent, filed 26 November 1908 and granted 1909, for a "jeu de bataille avec pièces mobiles sur damier"; Depaulis's view that it grew from a game of Edan's of the 1880s; sold from 1910 by Au Jeu Retrouvé, in Britain before the First World War; H. P. Gibson & Sons from 1925, later as The Attack; Tri-tactics (1932) with Dover Patrol and Aviation; Stratego (1946) nearly the same game; R. C. Bell on Jungle being too late to be its parent **Source:** Wikipedia, L'Attaque and Hermance Edan (citing Depaulis, Bell, Horn and de Voogt); a translation of the French rules (rulespal.com)

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/lattaque.js`](../../src/rules/lattaque.js) |
| Table presenter | [`src/hall/table-lattaque.js`](../../src/hall/table-lattaque.js) |
| 3D model | [`src/hall/build-lattaque.js`](../../src/hall/build-lattaque.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
