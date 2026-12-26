<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Toguz Korgool

**Wing VI · Games of the World** · traditional · Kyrgyzstan and Kazakhstan

[← Nard](nard.md) · [All games](README.md) · [Dablot Prejjesne →](dablot.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played (Toguz Korgool Federation, 1993) |
| Family | [Mancala](README.md#mancala) |
| Exhibit id | `toguz`: `[librarium_archives start="toguz"]` |

## At a glance

```mermaid
mindmap
  root(("Toguz Korgool"))
    f0["Holes"]
      v0["Nine a side, nine stones in each"]
    f1["Stones"]
      v1["162"]
    f2["Take"]
      v2["An even number on the other side"]
    f3["Win"]
      v3["More than 81 stones"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Holes | Nine a side, nine stones in each |
| Stones | 162 |
| Take | An even number on the other side |
| Win | More than 81 stones |

## The placard

Toguz korgool, "nine sheep droppings", is the mancala game of the Kyrgyz; Kazakhs play it as togyz kumalak. Two rows of nine holes hold nine stones each, 162 in all, and between them lie the two kazans, where each player keeps the stones they take.

Stones are sown anticlockwise from any of your holes, the first back into the hole you emptied. A last stone that makes an even number on the other side takes them all. One that makes three can turn the hole into a tuzdyk (tuz, "salt"), yours for the rest of the game: every stone sown into it is yours. Each player may make only one, and where and when to make it is the heart of the game.

It is played across Central Asia and taught as a sport. The Toguz Korgool Federation was founded in Bishkek in 1993, world championships are held every two years, tournaments are played as far off as London and Prague, and the game is part of the World Nomad Games.

> The board is made for the hall, with a ram's-horn border after Kyrgyz carving. The rules are the Toguz Korgool Federation's, as Wikipedia gives them.

## A turn

```mermaid
flowchart TD
    S(["Your turn"]) --> P["Take all the stones from one of your holes"]
    P --> W["Sow anticlockwise, the first back into that hole (a single stone moves on)"]
    W --> L{"Last stone on the Scribe's side?"}
    L -->|"an even number there"| X["Take them all into your kazan"] --> G
    L -->|"three, and no tuzdyk yet"| T["That hole becomes your tuzdyk: take the three"] --> G
    L -->|"otherwise"| G{"More than 81 in a kazan, or the Scribe has nothing to sow?"}
    G -->|yes| E(["The rest go to their side; more than 81 wins"])
    G -->|no| N["The Scribe's turn"] --> S
```

## The rules as played here

1. Each of you has a row of nine holes, nine stones in each: 162 in all. The holes are numbered 1 to 9 from each player's left. Between the rows lie the two kazans, where taken stones are kept. You move first.
2. Take all the stones from one of your holes and sow them one by one, anticlockwise, into the holes that follow, round to the Scribe's side and back as far as they go. The first stone goes back into the hole you emptied; if it held a single stone, that stone moves on to the next hole.
3. If your last stone lands in one of the Scribe's holes and makes the stones there an even number, you take them all into your kazan.
4. If your last stone lands in one of the Scribe's holes and makes exactly three, that hole becomes your tuzdyk: you take the three, and every stone sown into it from then on is yours. Each player may make only one tuzdyk a game; never in the other side's ninth hole, and not in the hole numbered the same as the other side's tuzdyk.
5. The game ends when the player to move has no stones left to sow: the stones still on the board go to the side they lie on. Whoever has more than 81 stones wins (as soon as anyone has 82, the game is over); 81 each is a draw.

**Source:** Toguz korgool as the Toguz Korgool Federation plays it, as Wikipedia gives the rules: nine holes of nine stones, sowing from the hole emptied, even counts taken, one tuzdyk each, not in the ninth hole nor opposite the other side's, the stones on the board to the side they lie on at the end.

### Rule choices

- **Toguz Korgool:** the Toguz Korgool Federation's rules as Wikipedia gives them: nine holes of nine stones each; sowing anticlockwise from the hole emptied (a single stone moves on); an even number made on the other side is taken; a last stone making three on the other side makes a tuzdyk, one each, never in the other side's ninth hole nor in the hole numbered as the other's tuzdyk, and stones sown into it go to its owner. The game ends when the player to move has nothing to sow, the stones left going to the side they lie on, or as soon as a kazan holds more than 81.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/toguz-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/toguz-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Method:** Shared search: negamax with alpha-beta; captures played out at the leaves; iterative deepening; time budget per level. See [the Scribe](../scribe.md).

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 98–2 | 10–0 | 100 and 10 games, seats swapped |

**Game by game:** Stones in each kazan; a tuzdyk, worth more early, when more stones will pass through it; and a little for stones on one's own side. It never miscounts a hole, so below Sharp it is held back: Gentle plays half its moves at random and otherwise looks one move ahead, Fair one in five and two ahead. A player who always takes the most on offer beat Gentle in 52 games of 60 and Fair in 14

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** "nine sheep droppings"; *togyz kumalak* in Kazakh; nine holes of nine stones, 162 in all, two kazans; the rules of sowing, capture and the tuzdyk; *tuz*, "salt"; the Federation founded in Bishkek in 1993, world championships every two years, tournaments in London, Prague and elsewhere, part of the World Nomad Games **Source:** Wikipedia, Toguz korgool

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/toguz.js`](../../src/rules/toguz.js) |
| Table presenter | [`src/hall/table-toguz.js`](../../src/hall/table-toguz.js) |
| 3D model | [`src/hall/build-toguz.js`](../../src/hall/build-toguz.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
