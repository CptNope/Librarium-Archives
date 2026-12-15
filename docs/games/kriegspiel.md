<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Kriegspiel

**Wing V · The Modern Board Game** · 1899 CE · England · chess with an umpire

[← Chinese Checkers](chinese.md) · [All games](README.md) · [The Landlord's Game →](landlord.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Hidden positions](README.md#hidden-positions) |
| Exhibit id | `kriegspiel`: `[librarium_archives start="kriegspiel"]` |

## At a glance

```mermaid
mindmap
  root(("Kriegspiel (chess in the dark)"))
    f0["Board"]
      v0["Your own; the umpire's sees all"]
    f1["Umpire"]
      v1["#quot;No#quot;, captures, checks, #quot;Try!#quot;"]
    f2["Made by"]
      v2["Henry Michael Temple, 1899"]
    f3["Win"]
      v3["Checkmate, blind"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Board | Your own; the umpire's sees all |
| Umpire | "No", captures, checks, "Try!" |
| Made by | Henry Michael Temple, 1899 |
| Win | Checkmate, blind |

## The placard

Kriegspiel is chess in which neither player sees the other's pieces. Each sits at a board of their own, with a screen between them, and an umpire with a third board sees everything. A player tries a move; the umpire says "No" if it is not legal, and the player tries again. He announces only what both may know: that a move was made, the square of a capture but not the pieces, a check and the line it comes along, and whether a pawn can capture. Everything else must be worked out.

Henry Michael Temple made the game in 1899, borrowing his name from the Kriegsspiel, the war game played on maps that Georg von Reisswitz devised in 1812 for the training of Prussian officers. Strong players took it up, and it has been played ever since in chess clubs. At the RAND Corporation the staff played it across a partition; online it is played as Wild 16 on the Internet Chess Club.

> The screen and the umpire's board are made for the hall. The table plays the rules of the Chess Variant Pages, with the umpire answering "Any?" every turn; the Scribe plays blind as well, from its own pieces and what the umpire says, and is stronger at taking pieces than at finding a mate.

## A turn

```mermaid
flowchart TD
    Y(["Try a move your pieces could make"]) --> U{"Legal on the umpire's board?"}
    U -->|no| N["The umpire says No: try again"] --> Y
    U -->|yes| M["The move is made; the umpire announces it"]
    M --> A["A capture: its square. A check: its line. A pawn capture for the other side: Try!"]
    A --> E{"Checkmate, stalemate or a draw?"}
    E -->|no| O["The other player tries a move"] --> Y
    E -->|yes| R(["The game ends: both armies are shown"])
```

## The rules as played here

1. Chess, but you see only your own pieces. The umpire sees both and rules on every move. You are White and move first; the Scribe's pieces are hidden from you, as yours are from it.
2. Try any move your pieces could make on an empty board. If it is legal, it is made. If not (a piece stands in the way, the move leaves your king in check, a pawn moves onto a piece or captures nothing), the umpire says "No" and you try again: everyone hears the "No", but not the move tried.
3. After a move the umpire announces a capture and its square (not the pieces), and a check and its line: on the file, on the rank, on the long or the short diagonal (of the two through the king's square), or by a knight. He also says whether the player to move has a pawn capture ("Try!").
4. Castling, en passant and promotion (always to a queen) are as in chess; a promotion is not announced. Checkmate wins; stalemate, bare kings, or fifty moves each without a capture or pawn move are draws. At the end both armies are shown.

**Source:** Kriegspiel as the Chess Variant Pages give it: a move refused with "No", captures announced by square only, checks by their line, and "Any?" answered "Try!" or "No". Here the umpire answers "Any?" for the player to move every turn, without the duty to try a pawn capture that asking brings. Promotion is always to a queen, and there is no draw by repetition.

### Rule choices

- **Kriegspiel:** the Chess Variant Pages' rules: a move refused is answered "No" (heard by both, the move tried by neither), a capture announced by its square only, a check by its line (file, rank, the long or the short diagonal through the king's square, or a knight), and "Any?" answered for the player to move every turn, without the duty to try a pawn capture. Promotion is always to a queen and not announced; no draw by repetition. The Scribe plays blind too, from its own pieces and the announcements.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/kriegspiel-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/kriegspiel-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Games with hidden cards and tiles:** Plays blind, as you do: it reads only its own pieces and what the umpire announces. It pictures the enemy army where it began, less every piece it has taken (Sharp also puts an enemy piece on each square where one of its own was taken), and keeps a list of the squares the enemy king may be on: after each enemy move the king may have stepped, and it cannot stand where the Scribe's pieces stand or attack; a check narrows it to the attacked squares, no check rules them out. It tries first a pawn capture when there is a Try, a recapture where it has just lost a piece, a way out of check, then the move that develops its pieces best against the pictured army, avoiding squares the pictured pawns attack. Late in the game it pushes pawns to queen, and with the enemy nearly bare (it knows how many men are left: sixteen less its captures) it hunts, spreading its heavy pieces over the squares the king may be on. Gentle tries any move, and a pawn capture when it hears Try.

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 13–5, 42 drawn | 7–4, 49 drawn | 60 games each, colours swapped; blind, both sides take pieces far more readily than they mate, and most games end by the fifty-move rule |

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** each player sees only their own pieces; an umpire sees both; a refused move is answered "No"; captures announced by square, not pieces; checks by their line (file, rank, long or short diagonal, knight); "Any?" answered "Try!" **Source:** The Chess Variant Pages, Kriegspiel; Wikipedia, Kriegspiel (chess)
- **Claims:** invented by Henry Michael Temple in 1899, after the Kriegsspiel, Georg von Reisswitz's war game of 1812; played at RAND across a partition; Wild 16 on the Internet Chess Club **Source:** Wikipedia, Kriegspiel (chess)

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/kriegspiel.js`](../../src/rules/kriegspiel.js) |
| Table presenter | [`src/hall/table-kriegspiel.js`](../../src/hall/table-kriegspiel.js) |
| 3D model | [`src/hall/build-kriegspiel.js`](../../src/hall/build-kriegspiel.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
