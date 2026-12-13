<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Sixteen Soldiers

**Wing VI · Games of the World** · recorded in 1909 · Sri Lanka, India and Bangladesh

[← Makruk](makruk.md) · [All games](README.md) · [Bagh-chal →](baghchal.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Capture games](README.md#capture-games) |
| Exhibit id | `sholo`: `[librarium_archives start="sholo"]` |

## At a glance

```mermaid
mindmap
  root(("Sixteen Soldiers (Sholo Guti)"))
    f0["Board"]
      v0["The alquerque square and two triangles: 37 points"]
    f1["Soldiers"]
      v1["Sixteen each"]
    f2["Take"]
      v2["By jumping, again and again"]
    f3["Win"]
      v3["Take them all"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Board | The alquerque square and two triangles: 37 points |
| Soldiers | Sixteen each |
| Take | By jumping, again and again |
| Win | Take them all |

## The placard

In Bangladesh it is sholo guti, "sixteen pieces", and it is popular in the villages, where the board is drawn on the ground and played with stones; in India it is known as cows and leopards. Each player has sixteen soldiers on an alquerque board with a triangle on two sides, and the aim is to take them all.

Henry Parker described it in Ancient Ceylon in 1909 as hēwākam keliya, the war game, and noted that it was played in India and Bangladesh as sōlah guttiya, sixteen balls. Sri Lanka has bigger relatives: peralikatuma, with twenty-three pieces a side and four triangles, and kotu ellima, with twenty-four.

Soldiers move along the lines in any direction and take by jumping, as in draughts, and may go on jumping in one turn; but taking is never compulsory.

> The board is made for the hall, drawn in clay, with shells and seeds for the stones. The starting points are as the game is usually set out; the draw after sixty moves each without a take is our house rule.

## A turn

```mermaid
flowchart TD
    S(["Your turn"]) --> Q{"Can a soldier jump an enemy soldier?"}
    Q -->|"yes, if you like"| J["Jump it, along a line, to the empty point beyond; take it"]
    J --> A{"Another jump from there?"}
    A -->|"yes, and you go on"| J
    A -->|"no, or you stop"| W
    Q -->|"no, or you'd rather not"| M["Move a soldier one step along a line, any way"] --> W
    W{"All the Scribe's soldiers taken?"} -->|yes| E(["You win"])
    W -->|no| N["The Scribe's turn"] --> S
```

## The rules as played here

1. The board is an alquerque square with a triangle on two opposite sides. You have sixteen soldiers, on the two rows of the square nearest you and your triangle; the Scribe has sixteen opposite. The middle row starts empty. You move first.
2. On your turn, move one soldier along a line to the next empty point, in any direction, forward, sideways or back. Diagonals run only through some points, and the triangles' lines join the square's.
3. Or take: jump one of your soldiers over an enemy soldier next to it, along a line, to the empty point just beyond, and remove the soldier jumped. From there you may jump again, taking another, as long as you can, and stop whenever you like. Taking is never compulsory. A turn is a move or a take, not both.
4. Take all sixteen of the Scribe's soldiers to win. A player left with no move loses; after sixty moves each without a take, the game is drawn.

**Source:** Sixteen soldiers as Wikipedia gives it, after Henry Parker's Ancient Ceylon (1909) and the Bangla Academy: the board, sixteen pieces each, moves in any direction, jumps that may go on, taking never compulsory, all taken to win. The starting points (each side's two rows and triangle, the middle row empty) are as the game is usually set out. The loss for a player with no move and the draw after sixty moves each without a take are our house rules.

### Rule choices

- **Sixteen Soldiers:** after Wikipedia (Parker, 1909; the Bangla Academy): the alquerque square with a triangle on two opposite sides, 37 points, the triangles' lines running on from the square's; sixteen soldiers each, set on the two rows of the square nearest their player and that player's triangle, the middle row empty; moves along a line in any direction; jumps that may go on and may stop, never compulsory; all taken to win. House rules: a player with no move loses, and sixty moves each without a take is a draw.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/sholo-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/sholo-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Method:** Shared search: negamax with alpha-beta; captures played out at the leaves; iterative deepening; time budget per level. See [the Scribe](../scribe.md).

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 12–0 | 1–0, 11 drawn | 12 each, seats swapped; two careful sides stand off until the sixty-move count |

**Game by game:** Soldiers most of all; then soldiers that could be taken next move, and going forward. Chains of jumps are tried first and played out at the end of the search. Gentle steps at random one move in five

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** *sholo guti*, "sixteen pieces", in Bangladesh, popular in villages, drawn on the ground and played with stones; cows and leopards in India; Henry Parker, *Ancient Ceylon* (1909), *hēwākam keliya*, the war game, and *sōlah guttiya*, sixteen balls; peralikatuma (23 pieces, four triangles) and kotu ellima (24); moves in any direction, jumps that may go on, never compulsory, all taken to win **Source:** Wikipedia, Sixteen Soldiers (after Parker and Rashid Haider of the Bangla Academy)

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/sholo.js`](../../src/rules/sholo.js) |
| Table presenter | [`src/hall/table-sholo.js`](../../src/hall/table-sholo.js) |
| 3D model | [`src/hall/build-sholo.js`](../../src/hall/build-sholo.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
