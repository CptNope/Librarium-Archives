<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Puluc

**Wing VI · Games of the World** · recorded in 1906 · Belize and Guatemala · the Maya

[← Zohn Ahl](zohnahl.md) · [All games](README.md) · [Liar's Dice →](dudo.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Rules survive in writing |
| How we know them | Recorded by Sapper, Culin and Bell; Verbeeck (1998) |
| Family | [Race games](README.md#race-games) |
| Exhibit id | `puluc`: `[librarium_archives start="puluc"]` |

## At a glance

```mermaid
mindmap
  root(("Puluc (Bul)"))
    f0["Road"]
      v0["9 spaces between two houses"]
    f1["Dice"]
      v1["Four maize kernels: 1 to 4, or 5"]
    f2["Pieces"]
      v2["5 each"]
    f3["Recorded by"]
      v3["Karl Sapper, 1906"]
    s["Rules"]
      sv["Rules survive in writing"]
```

| | |
| --- | --- |
| Road | 9 spaces between two houses |
| Dice | Four maize kernels: 1 to 4, or 5 |
| Pieces | 5 each |
| Recorded by | Karl Sapper, 1906 |

## The placard

Puluc, also called bul or boolik, is a running fight played by Maya peoples of Belize and the Guatemalan highlands, the Mopan and the Kekchi among them. In several Mayan languages bul means to play with dice. The German geographer Karl Sapper described the Kekchi game in 1906, Stewart Culin the next year, and R. C. Bell put it in his Board and Table Games of 1960. Whether it is older than the Spanish conquest nobody knows, though Culin thought so.

A row of sticks or maize kernels laid on the ground or a mat makes the road, and the gaps between them are its spaces, with each side's house at one end. The dice are four kernels of maize blackened on one side: count the black sides, and none at all counts five. Pieces run at each other from both ends.

Land on an enemy and you take it prisoner: your piece climbs on top and carries it back toward your house, where it dies. But a tower belongs to whoever is on top, so the enemy can land on it, take the whole tower and free their own. The linguist Lieve Verbeeck watched the game played in southern Belize and in 1998 described five ways of playing it, some on roads of twenty spaces or more.

> The mat, the sticks and the stones are made for the hall after the written accounts. The road of nine spaces and one throw a turn follow R. C. Bell. Bell also lets a stone be rescued from the middle of a tower; here it goes free when the tower gets home, unless you turn on Free your own from a tower under Options.

## A turn

```mermaid
flowchart TD
    S(["Five stones in each house, at the two ends of a road of nine spaces"]) --> T["Throw four kernels: count the black sides; none counts 5"]
    T --> M{"Bring a stone out, or move a stone or tower of yours"}
    M --> L{"Where does it land?"}
    L -->|"on an enemy"| C["Take it prisoner: the tower turns for your house"]
    L -->|"off the far end"| O["Back to your house, to come out again"]
    L -->|"home, with prisoners"| K["The prisoners die; your own in the tower go free"]
    L -->|"an empty space"| N
    C --> N{"A side with no stones left?"}
    O --> N
    K --> N
    N -->|no| R["The other side throws"] --> T
    N -->|yes| W(["The side that killed them all wins"])
```

## The rules as played here

1. You have five pale stones in your house, at the left end of the road; the Scribe has five dark ones in its house at the right. The road between is nine spaces. Your pieces run to the right, the Scribe's to the left.
2. Throw four maize kernels, each blackened on one side, and count the black sides: 1 to 4 count as many, and none counts 5. Each throw moves one piece: bring a new one out of your house onto the road, or move one already out.
3. A piece may jump over any others, but may not land on one of yours.
4. Land on an enemy piece and you take it prisoner: your piece sits on top of it, and the tower turns round and heads back to your house, taking any piece it lands on as it goes. A tower belongs to whoever is on top, so the enemy can land on it and take the whole tower, freeing their own pieces in it.
5. A piece that runs off the far end of the road goes home to your house, to come out again. A tower that gets home kills the enemy pieces in it, and yours in it are free again.
6. With Free your own from a tower on (under Options), as R. C. Bell allows: when a tower of yours holds one of your stones under an enemy one, you may move just the part from that enemy stone up, and leave your stone free on the space.
7. Kill all five of the Scribe's pieces to win. If every piece a side has left is a prisoner in the other's towers, with none in its house to come out, it can never move again, and it has lost: the game ends there, without carrying the prisoners home.

**Source:** After R. C. Bell, Board and Table Games from Many Civilizations (1960), from Karl Sapper's account of the Kekchi Maya (1906). Bell's rescue of a piece from the middle of a tower is an option, off unless chosen, so your pieces in a tower go free when it gets home; and after 200 throws each, the side that has killed more pieces wins: those are our choices.

### Rule choices

- **Puluc:** R. C. Bell's two-player game (1960) from Karl Sapper's account of the Kekchi (1906): a road of nine spaces between two houses, five stones a side running at each other, one throw of four maize kernels a turn (the black sides counted, none counting 5). A stone may jump others but not land on its own side; landing on an enemy stone or tower takes it, the tower turns for its owner's house, and a tower that gets home kills the enemy stones in it and frees its own. Bell also lets a player free their own stone from the middle of a tower they control; the hall frees them only when the tower gets home, unless Free your own from a tower is turned on under Options: then the part of the tower from the enemy stone on yours upward may move on by itself, leaving your stone free on the space. After 200 throws each, the side that has killed more wins (Bell gives no limit).

### Rules you can turn on or off

Each is a button under Options. Changing one restarts the game.

| Rule | Default |
| --- | --- |
| Free your own from a tower | off |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | No |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/puluc-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/puluc-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Method:** Rules of thumb: scored moves for dice games; Mehen, two throws ahead at Sharp; Liubo, two throws ahead at Sharp; Faro, as a punter beside you; Bell and Hammer, bidding up to each card's sampled worth; Generala, keeping the dice worked out exactly over every throw; Shut the Box, the exact score to expect from every set of tiles; Pig, the exact chance of winning from every position. See [the Scribe](../scribe.md).

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 72% | 56% | 600 each |

**Game by game:** Prisoners taken and carried home, its own stones freed, and how far each tower has still to go; against that, the chance the other side can land on each of its towers with one throw, weighted by what the tower holds. Sharp also looks one throw ahead, at the other side's best answer to each throw

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** also bul or boolik; played by Maya peoples of Belize and the Guatemalan highlands, the Mopan and Kekchi among them; bul means to play with dice in several Mayan languages; Karl Sapper 1906, Stewart Culin 1907, R. C. Bell 1960; older than the conquest unknown, Culin thought so; four maize kernels blackened on one side, none counting five; prisoners carried home in a tower that belongs to whoever is on top; Lieve Verbeeck in southern Belize, 1998, five ways of playing, roads of twenty or more **Source:** Wikipedia, Bul (game); RulesPal, Puluc

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/puluc.js`](../../src/rules/puluc.js) |
| Table presenter | [`src/hall/table-puluc.js`](../../src/hall/table-puluc.js) |
| 3D model | [`src/hall/build-puluc.js`](../../src/hall/build-puluc.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
