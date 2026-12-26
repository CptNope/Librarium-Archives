<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Sáhkku

**Wing VI · Games of the World** · by 1841 CE · Sápmi · the Arctic coast

[← Dablot Prejjesne](dablot.md) · [All games](README.md) · [Tangram →](tangram.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Race games](README.md#race-games) |
| Exhibit id | `sahkku`: `[librarium_archives start="sahkku"]` |

## At a glance

```mermaid
mindmap
  root(("Sáhkku"))
    f0["Board"]
      v0["Three rows of fifteen"]
    f1["Dice"]
      v1["Three sticks: X, III, II and blank"]
    f2["The king"]
      v2["Serves whoever reached him last"]
    f3["Win"]
      v3["Take all the soldiers"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Board | Three rows of fifteen |
| Dice | Three sticks: X, III, II and blank |
| The king | Serves whoever reached him last |
| Win | Take all the soldiers |

## The placard

Two rows of soldiers face each other across a long board, all asleep. A die marked with a cross, the sáhkku, wakes them one by one, and they set off round the three rows, taking whoever they land on. In the middle stands a king who belongs to nobody, until a soldier reaches him. Then he fights for that side, until the other side gets to him.

It was played along the far north of Sápmi, from Lyngen to Pechenga. The first written mention is from 1841 and the oldest board to survive from 1876, though a book of 1673 already describes dice like these. Preachers condemned it as sinful. When the coast was burned in 1944 and 1945, hardly anything the Sámi there owned was left, and few sets older than that are known outside museums.

In the 1960s it was still played here and there, often in secret. Copies of old boards were made in the 1970s and 1980s, and since 2018 there have been open cups at Oslo and Unjárga. Every district had rules of its own; this table uses one of them.

> The rules are those Alan Borvo published in 2001. The board, the standing figures and the dice are the hall's own.

## A turn

```mermaid
flowchart TD
    S(["Throw the three stick dice"]) --> D{"A die left that you can use?"}
    D -->|"no"| O["The other side throws"] --> S
    D -->|"X"| X["Wake a soldier and move it one place, or move a woken piece one place"]
    D -->|"II or III"| M["Move a woken soldier, or your king, that many places"]
    X --> L{"Where did it land?"}
    M --> L
    L -->|"on a woken enemy"| T["Take it"]
    L -->|"a soldier, on the king"| K["The king serves you"]
    L -->|"anywhere else"| D
    K --> D
    T --> E{"Any enemy soldiers left?"}
    E -->|"yes"| D
    E -->|"no"| W(["You win"])
```

## The rules as played here

1. You have the row of fifteen soldiers nearest you, and the Scribe has the row opposite. The king stands in the castle at the centre and serves nobody yet. You throw first.
2. Throw three stick dice, marked X, III, II and blank. X counts one, III three and II two; a blank counts nothing. Use the dice in any order, each on one piece. A die you can use, you must.
3. A soldier sleeps until an X wakes it and moves it one place. Until then it cannot be moved, or taken.
4. Soldiers go to the right along their own row, back along the middle, to the right again along the enemy's row, back along the middle, and so home, round and round. They may pass over others.
5. Land on a woken enemy and you take it. You may not land on a sleeping soldier, or on your own.
6. Reach the king with a soldier and he serves you, until an enemy soldier reaches him. Move him with a die like a soldier, but straight in any direction, along or across the rows. He takes enemies he lands on, and is never taken himself.
7. Take all the Scribe's soldiers to win. After 120 throws each, the side with more left wins.

**Source:** Sáhkku as Alan Borvo described it in Board Game Studies 4 (2001), after the Ludii game database. Every district had rules of its own. Left out here: throwing three X's to begin. The rule that a die must be used, and the end after 120 throws each, are the hall's.

### Rule choices

- **Sáhkku:** one version of many, from Alan Borvo (2001). Throwing three X's to begin is left out. That a die must be used if it can be, and the end after 120 throws each, are ours. Sleeping soldiers are laid on their sides here so that they are easy to tell.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | No |
| Saved and resumed | No |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/sahkku-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/sahkku-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

Before each throw is used, the Scribe weighs every way of spending the three dice: soldiers taken and woken, the king won or lost, and which of its men could be hit next. Sharp also tries its best few plans against a dozen throws of yours. Gentle often settles for less than the best.

## Sources

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/north.js`](../../src/rules/north.js) |
| Table presenter | [`src/hall/table-north.js`](../../src/hall/table-north.js) |
| 3D model | [`src/hall/build-north.js`](../../src/hall/build-north.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
