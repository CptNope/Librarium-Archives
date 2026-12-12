<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Mehen

**Wing I · The Dawn of Play** · c. 3100–2300 BCE · Egypt · Early Dynastic to Old Kingdom

[← Senet](senet.md) · [All games](README.md) · [The Başur Höyük Pieces →](basur.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Rules reconstructed |
| How we know them | Lost |
| Family | [Race games](README.md#race-games) |
| Exhibit id | `mehen`: `[librarium_archives start="mehen"]` |
| Marbles | **Four marbles each** · Six marbles each |

## At a glance

```mermaid
mindmap
  root(("Mehen"))
    f0["Board"]
      v0["Coiled serpent, segmented"]
    f1["Pieces"]
      v1["Lions and marbles"]
    f2["Players"]
      v2["Up to six"]
    f3["Rules"]
      v3["Lost; our own reconstruction"]
    s["Rules"]
      sv["Rules reconstructed"]
```

| | |
| --- | --- |
| Board | Coiled serpent, segmented |
| Pieces | Lions and marbles |
| Players | Up to six |
| Rules | Lost; our own reconstruction |

## The placard

The Mehen board is a snake coiled around itself, with its head at the center and its tail at the rim. It shares its name with a serpent god who wrapped around the sun god Ra to protect him on his night journey.

Up to six players moved small lion figures and marbles along the coils. The game faded after the Old Kingdom, and no text explains how it worked. Scholars have suggested the pieces raced from the tail toward the snake's head; one recent reading has the players guess at hidden marbles to move. Every version played today is a guess.

This table plays a reconstruction of our own. Marbles race from the tail to the head, and a marble that gets home wakes its owner's lion, which prowls the coils and eats the other side's marbles. The stick throws, the 31 spaces of the body and the lions' hunt are our choices, not the Egyptians'.

> The ancient rules are lost. This table plays a reconstruction of our own, a guess like every Mehen played today.

## A turn

```mermaid
flowchart TD
    S(["Marbles wait by the serpent's tail; each side's lion sleeps in the head"]) --> T["Throw four sticks: count the white sides; none counts 5"]
    T --> M{"A marble can move?"}
    M -->|yes| C{"Move a marble, or let your lion pounce on an enemy marble"}
    M -->|no| F["Your lion moves, if it can"]
    C -->|"marble"| H{"Reached the head?"}
    C -->|"lion"| E["It eats the marble: out of the game"]
    H -->|yes| K["Home and safe; the first one home wakes your lion"]
    H -->|no| N
    K --> N{"Marbles left to play, on either side?"}
    E --> N
    F --> N
    N -->|yes| R["The other side throws"] --> T
    N -->|no| W(["More marbles home wins"])
```

## The rules as played here

1. No rules for Mehen survive. This table plays a reconstruction of our own, built on what the boards and the pieces found with them suggest; it is a guess, like every Mehen played today.
2. The serpent's body is 31 spaces, from the tail at the rim to the head at the centre. You have four pale marbles and a gilded lion; the Scribe has four red marbles and a grey lion. (Under Options you can play with six marbles each.)
3. Throw four sticks and count the white sides: 1 to 4 count as many, and none counts 5. Each throw moves one of your pieces that many spaces: bring a marble onto the tail, or move one already on the coils toward the head.
4. A marble needs no exact throw for the head: any throw that reaches it carries the marble home, safe for the rest of the game.
5. Only one piece may stand on a space of the body, so a marble may not land on another piece, but it may jump over any.
6. Your lion wakes in the head when your first marble gets there. It prowls down the coils to the tail, then back up to the head, and round again, turning at each end (a throw that would take it further ends there). A lion moves only to pounce: when the throw would land it on an enemy marble, you may move it instead of a marble, and it eats that marble, which is out of the game. When none of your marbles can move, the lion must move instead if it can, landing on an empty space or an enemy marble. Marbles in the head are safe.
7. You must move if you can. The game ends when neither side has a marble left to play: whoever brought more marbles home wins, and the same number is a draw.

**Source:** A reconstruction of our own. The ancient rules are lost; the race from the tail to the head follows Ranke (1920), Piccione (1990) and Kendall (2007), and the marbles and lions are the pieces found with the boards; the stick throws, the length of the body, the number of marbles and the way the lions hunt are our choices.

### Rule choices

- **Mehen:** no rules survive, so the table plays a reconstruction of our own, and the placard and the rules say so. What it keeps from the evidence: a race from the tail at the rim to the head at the centre (Ranke 1920, Piccione 1990, Kendall 2007), and marbles and a lion for each player, the pieces found with the boards. What it invents: four stick dice (1 to 4 white sides, none counting 5); a body of 31 spaces; four marbles each (six under Options); one piece to a space of the body; the head reached without an exact throw; and the lions, which wake in the head when their side's first marble gets home and prowl the coils, turning at each end, moving only to pounce on an enemy marble (or when no marble can move). When neither side has a marble to play, more marbles home wins. Masters's recent reading (2024), in which the players guess at hidden marbles to move, is mentioned on the placard but not played: a swap rule taken from it made every test game run long, as marbles traded places back and forth.

### Marbles

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Four marbles each | the default |
| Six marbles each |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | No |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/mehen-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/mehen-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 489–287, 224 drawn | 430–329, 241 drawn | 1,000 each; the same number of marbles home is a draw, and the sticks decide much |

**Game by game:** Marbles home, how far the rest have come, and, for the side whose lion is to move, the chance it pounces on each marble it can reach with one throw; a lion near enemy marbles and facing them is worth a little more. Sharp looks two throws ahead, the other side's and its own, taking the best move for each throw

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** the race from the tail at the rim toward the head is the scholars' suggestion (Ranke, Piccione, Kendall); one recent reading has the players guess at hidden marbles to move (Masters, 2024); every Mehen played today is a guess; the table's stick throws, 31 spaces and lions' hunt are our own **Source:** Wikipedia, Mehen (game); Masters of Games, after Masters 2024; Ludii, Mehen

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/mehen.js`](../../src/rules/mehen.js) |
| Table presenter | [`src/hall/table-mehen.js`](../../src/hall/table-mehen.js) |
| 3D model | [`src/hall/build-mehen.js`](../../src/hall/build-mehen.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
