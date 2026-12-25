<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Sprouts

**Wing VII · Games of Reason** · 1967 CE · Cambridge · John Conway and Michael Paterson

[← Bulls and Cows](bulls.md) · [All games](README.md) · [Sim →](sim.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Games of pure reason](README.md#games-of-pure-reason) |
| Exhibit id | `sprouts`: `[librarium_archives start="sprouts"]` |
| Start with | 2 spots · **3 spots** · 4 spots · 5 spots |

## At a glance

```mermaid
mindmap
  root(("Sprouts"))
    f0["Players"]
      v0["Two"]
    f1["Start"]
      v1["Two to five spots here"]
    f2["Win"]
      v2["Draw the last line"]
    f3["Perfect play"]
      v3["First player wins from 3, 4 or 5 spots; second from 2"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two |
| Start | Two to five spots here |
| Win | Draw the last line |
| Perfect play | First player wins from 3, 4 or 5 spots; second from 2 |

## The placard

A few spots on a sheet of paper. Draw a line from one spot to another, or back to itself, without crossing any line, and put a new spot on it; no spot may have more than three lines. Whoever cannot move loses. John Horton Conway and Michael Paterson invented it at Cambridge in 1967, and Martin Gardner took it to the world in Scientific American that July.

It looks as if it could go on for ever, since every move adds a spot. It cannot: each spot has three lives, a move spends two and gives back one, so a game from n spots is over within 3n - 1 moves.

What matters is not the shape of a line but which spots it shuts away from which, and that makes Sprouts a game of topology. It is hard to work out: by hand only up to seven spots have been solved. Computers have reached far beyond, and every answer fits one conjecture: the first player wins when the number of spots leaves 3, 4 or 5 on division by six. No one has proved it.

## A turn

```mermaid
flowchart TD
    S(["Two to five spots on a sheet"]) --> M{"Can you draw a line that crosses nothing, between spots with a life left?"}
    M -->|yes| L["Draw it, and put a new spot on it"] --> O["The other player's turn"] --> M
    M -->|no| X(["You lose: whoever drew the last line wins"])
```

## The rules as played here

1. A few spots are marked on a sheet of paper. Take turns: draw a line from one spot to another, or from a spot round and back to itself, and put a new spot somewhere on the line you have drawn.
2. A line may not cross itself or any other line, or pass through a spot. No spot may have more than three lines meeting at it (a line that begins and ends at a spot counts twice).
3. Whoever draws the last line wins: if you cannot move, you lose.
4. Click a spot, then a ring: each ring is the new spot on a line you could draw, and the faint line shows its way. The hall offers one line for every way that makes a difference to the game, and moves the drawing a little after each turn to leave room.
5. Starting with n spots, the game always ends within 3n - 1 moves. With perfect play the first player wins from 3, 4 or 5 spots, and the second from 2.

**Source:** John H. Conway and Michael S. Paterson, Cambridge, 1967; Martin Gardner, Mathematical Games, Scientific American, July 1967; who wins from each number of spots from Julien Lemoine and Simon Viennot, "Computer analysis of Sprouts with nimbers" (2010), and checked by the hall's own search. The choice of lines, and the drawing's shifting to make room, are the hall's.

### Rule choices

- **Sprouts:** lines are chosen, not drawn freehand. The hall works out every line that makes a difference to the game (which spots it joins, and which it shuts away from which) and offers one drawing of each; now and then, on a crowded sheet, it cannot find room to draw one of them, and leaves it out, but it never ends a game while a line could still be drawn. After each move the drawing shifts a little to leave room.

### Start with

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| 2 spots |  |
| 3 spots | the default |
| 4 spots |  |
| 5 spots |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/sprouts-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/sprouts-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe looks only at which spots can still reach which. That makes the whole game small enough to search to the end, even from five spots, so at Sharp it always draws a winning line when there is one. Fair does so seven times in ten and Gentle three, and otherwise they draw any line.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** John Conway and Michael Paterson, Cambridge, 1967; Gardner's column of July 1967; at most 3n - 1 moves; solved by hand up to seven spots; the conjecture that the first player wins when n leaves 3, 4 or 5 on division by six, borne out by every computed value and not proved **Source:** Julien Lemoine and Simon Viennot, "Computer analysis of Sprouts with nimbers" (2010); *Scientific American* 217(1), July 1967, p. 112; Gardner's own column of October 1970, which looks back to it; the hall's own search, which agrees for one to five spots

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/sprouts.js`](../../src/rules/sprouts.js) |
| Table presenter | [`src/hall/table-wing-vii.js`](../../src/hall/table-wing-vii.js) |
| 3D model | [`src/hall/build-wing-vii.js`](../../src/hall/build-wing-vii.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
