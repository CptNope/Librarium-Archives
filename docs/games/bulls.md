<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Bulls and Cows

**Wing VII · Games of Reason** · traditional · Britain · a duel of secret numbers

[← Kayles](kayles.md) · [All games](README.md) · [Sprouts →](sprouts.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Hidden positions](README.md#hidden-positions) |
| Exhibit id | `bulls`: `[librarium_archives start="bulls"]` |
| Numbers | **Four digits** · Three digits |

## At a glance

```mermaid
mindmap
  root(("Bulls and Cows"))
    f0["Players"]
      v0["Two"]
    f1["Needs"]
      v1["Paper and pencil"]
    f2["Numbers"]
      v2["5,040 of four different digits"]
    f3["Always enough"]
      v3["Seven guesses, played perfectly"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two |
| Needs | Paper and pencil |
| Numbers | 5,040 of four different digits |
| Always enough | Seven guesses, played perfectly |

## The placard

Each player writes down a number of four different digits and hides it. A bull is a digit you have guessed in its right place, a cow one that belongs somewhere else. From those two words you work out the rest.

British schoolchildren played it on paper for a long time. It is often said to be a century old, but we have found nothing to prove it. What is certain is its second life. In the late 1960s Frank King wrote a version called MOO for Titan, the great computer at Cambridge, with a league table of the best players, and it grew so popular that the managers had to stop it swamping the machine. It crossed to MIT and to Bell Labs, where Ken Thompson wrote one for the first Unix.

At about the same time Mordecai Meirowitz, in Israel, worked out a game with coloured pegs on the same idea, which became Mastermind. There are 5,040 numbers to choose from. Played perfectly, seven guesses are always enough, and the average is a little over five.

## A turn

```mermaid
flowchart TD
    S(["Each side writes a secret number"]) --> G["Guess the other's number"]
    G --> A["The answer: bulls for right places, cows for wrong ones"]
    A --> O["The other side guesses"] --> R{"Was either right?"}
    R -->|no| G
    R -->|one| X(["Whoever found it wins"])
    R -->|both| D(["A draw"])
```

## The rules as played here

1. Each side writes down a secret number of four digits, all different. It may begin with 0. Choose yours, or press Pick one for me.
2. Then take turns to guess the other's number. You guess first. A guess is also four different digits.
3. The answer is given in bulls and cows. A bull is a right digit in the right place; a cow is a right digit in the wrong place. If the number is 4271 and the guess 1234, the answer is one bull (the 2) and two cows (the 4 and the 1).
4. Whoever finds the number in fewer guesses wins. If you find it first, the Scribe still has its last guess of the round, and if that is right too, the game is drawn.

**Source:** The pencil-and-paper game as usually played. That the round is finished is one common custom; in others the first right guess wins.

### Numbers

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Four digits | the default |
| Three digits |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | No |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/bulls-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/bulls-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe knows only its own guesses and their answers. Fair guesses any number that agrees with all of them, and Gentle with the last two only. Sharp chooses the guess whose answers would split what is left into the most parts, even if that guess cannot be right. It does not look at your number.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** Frank King's MOO at Cambridge; the managers' limits on it; Multics and Unix **Source:** Wikipedia, Bulls and cows; Ken Thompson's manual page
- **Claims:** played on Titan in 1968, with a table of the best players **Source:** John Francis, *Strategies for playing MOO* (2010)
- **Claims:** seven guesses always enough; an average of 5.21 **Source:** Wikipedia, Bulls and cows

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/boards.js`](../../src/rules/boards.js) |
| Table presenter | [`src/hall/table-boards.js`](../../src/hall/table-boards.js) |
| 3D model | [`src/hall/build-boards.js`](../../src/hall/build-boards.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
