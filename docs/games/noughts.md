<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Noughts and Crosses

**Wing VII · Games of Reason** · 1858 CE · Everywhere · tic-tac-toe

[← The Icosian Game](icosian.md) · [All games](README.md) · [The Fifteen Puzzle →](fifteen.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Alignment, connection and blocking](README.md#alignment-connection-and-blocking) |
| Exhibit id | `noughts`: `[librarium_archives start="noughts"]` |
| Game | **Fill the grid** · Three marks each, then slide |

## At a glance

```mermaid
mindmap
  root(("Noughts and Crosses"))
    f0["Players"]
      v0["Two"]
    f1["Board"]
      v1["Nine squares"]
    f2["Win"]
      v2["Three in a row"]
    f3["Perfect play"]
      v3["Always a draw"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two |
| Board | Nine squares |
| Win | Three in a row |
| Perfect play | Always a draw |

## The placard

Nine squares, crosses against noughts, three in a row wins. For most people it is the first game they ever see through: sooner or later every child notices that nobody who is careful can lose. The British name is first found in print in 1858, in Notes and Queries.

Rows of three are far older. The Romans had terni lapilli, "three pebbles at a time", and three men's morris was cut into cloister seats in 13th-century England. In those each player has only three pieces and must move them once they are down, so the board never fills. You can play that game here too, under Options.

In 1952 Sandy Douglas, working on his doctorate at Cambridge, taught the EDSAC computer to play a perfect game against a person, with the grid drawn on a cathode-ray tube. It is one of the first computer games there ever was.

## A turn

```mermaid
flowchart TD
    S(["Nine empty squares"]) --> T["Mark an empty square (or, with three marks each down, slide one to the next point)"]
    T --> W{"Three of yours in a row?"}
    W -->|yes| X(["You win"])
    W -->|no| D{"Grid full (or forty turns)?"}
    D -->|yes| E(["A draw"])
    D -->|no| O["The other player's turn"] --> T
```

## The rules as played here

1. You play crosses and go first; the Scribe plays noughts. Take turns marking an empty square, and the first with three in a row, across, down or corner to corner, wins.
2. If the grid fills with no row of three, the game is a draw. Played without a mistake it always is: the Scribe at Sharp never loses, so look for a slip at Gentle or Fair.
3. Three marks each, then slide (under Options) is three men's morris, a much older game. Each player has only three marks. Once all six are down, a turn slides one of your marks along a line to the next empty point. It is a draw after forty turns, but whoever goes first can force a win, starting from the centre.

**Source:** Noughts and crosses as it is played everywhere. Three men's morris with the slide to a neighbouring point that H. J. R. Murray gives; in the commoner version a mark may move to any empty point. The draw after forty turns is the hall's. That the first player can win was worked out here by solving the game.

### Game

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Fill the grid | the default |
| Three marks each, then slide |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/noughts-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/noughts-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe sees both games to the end. In the full grid it searches every line of play, and at Sharp it never loses. Three men's morris it solves backwards from every finished position; there the first player can force a win from the centre, so at Sharp it can be beaten, but only without a slip. Fair picks a move at random about one time in seven, Gentle nearly half the time.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** first in print in 1858, *Notes and Queries*; terni lapilli; three men's morris in cloister seats, 13th century; Douglas and the EDSAC, 1952 **Source:** Wikipedia, Tic-tac-toe, Three men's morris, OXO

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/classics.js`](../../src/rules/classics.js) |
| Table presenter | [`src/hall/table-classics.js`](../../src/hall/table-classics.js) |
| 3D model | [`src/hall/build-classics.js`](../../src/hall/build-classics.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
