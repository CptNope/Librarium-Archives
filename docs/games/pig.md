<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Pig

**Wing V · The Modern Board Game** · 1945 CE · United States · a folk dice game

[← Hex](hex.md) · [All games](README.md) · [Four in a Row →](fourrow.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Dice games](README.md#dice-games) |
| Exhibit id | `pig`: `[librarium_archives start="pig"]` |
| Race | **To 100** · To 50 |

## At a glance

```mermaid
mindmap
  root(("Pig"))
    f0["Players"]
      v0["Two or more"]
    f1["Pieces"]
      v1["One die"]
    f2["Goal"]
      v2["First to 100"]
    f3["Beware"]
      v3["The one"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two or more |
| Pieces | One die |
| Goal | First to 100 |
| Beware | The one |

## The placard

One die, and one question: throw again, or stop while you are ahead? Every throw adds to the turn, and a one takes the whole turn away. John Scarne printed the rules in 1945 in Scarne on Dice, but Pig is a folk game and may well be older.

It looks like luck, and mostly it is. Stopping at twenty is a good rule of thumb. But the best play depends on both scores, and it was not known until Todd Neller and Clifton Presser of Gettysburg College worked it out by computer and published it in 2004. The player who starts wins just over 53 games in a hundred.

Many games since have been built on the same question, which Reiner Knizia calls jeopardy. Pass the Pigs, thrown with little plastic pigs in place of the die, is the best known.

## A turn

```mermaid
flowchart TD
    S(["Your turn"]) --> T["Throw the die"]
    T --> O{"A one?"}
    O -->|yes| L["The turn's points are lost"] --> N["The other player's turn"]
    O -->|no| A["Add it to the turn"] --> H{"Throw again, or hold?"}
    H -->|again| T
    H -->|hold| B["Bank the turn's points"] --> G{"100 or more?"}
    G -->|yes| W(["You win"])
    G -->|no| N
```

## The rules as played here

1. Be the first to 100. On your turn throw the die as often as you like, and add up what you throw.
2. Hold whenever you want to stop: your points for the turn are banked, and your pig moves up to them. Then it is the Scribe's turn.
3. But throw a one and your turn is over, with nothing for it. What you had banked before is safe.
4. Holding at twenty or so is a good rule of thumb, since past that a throw risks more than it can win. Late in the race, be braver if you are behind.
5. A race to 50 (under Options) is a shorter game.

**Source:** Pig with one die as John Scarne gave it in Scarne on Dice (1945). The Scribe at Sharp plays the best game there is, worked out by the method Todd Neller and Clifton Presser published in 2004.

### Rule choices

- **Pig:** one die, and a one loses the turn's points. The race to 50 is the hall's; two-dice versions are left out.

### Race

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| To 100 | the default |
| To 50 |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/pig-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/pig-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

At Sharp the Scribe plays the best game there is: the chance of winning is worked out exactly for every pair of scores and every turn total, by the method Neller and Presser published in 2004, and it throws or holds by that. The hall's figure for the first player, 53.06%, is theirs too. Fair holds at twenty, which is only a little worse, and Gentle holds too soon.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** first printed by Scarne in *Scarne on Dice*, 1945; optimal play, Neller and Presser, 2004; the first player's 53.06%; Knizia's "jeopardy" **Source:** Wikipedia, Pig (dice game); cs.gettysburg.edu/projects/pig. The figure also comes out of the hall's own solution

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/stakes.js`](../../src/rules/stakes.js) |
| Table presenter | [`src/hall/table-stakes.js`](../../src/hall/table-stakes.js) |
| 3D model | [`src/hall/build-stakes.js`](../../src/hall/build-stakes.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
