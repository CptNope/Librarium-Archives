<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Old Maid

**Wing IV · Printed Boards and Parlour Tables** · 1831 CE · United States and Europe · the odd one out

[← Crown and Anchor](crown.md) · [All games](README.md) · [Écarté →](ecarte.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 2 to 6 players |
| Rules | Still played |
| How we know them | Still played |
| Family | [Cards](README.md#cards) |
| Exhibit id | `oldmaid`: `[librarium_archives start="oldmaid"]` |
| Game | **Old Maid** · Black Peter |

## At a glance

```mermaid
mindmap
  root(("Old Maid"))
    f0["Players"]
      v0["Two to six here"]
    f1["Pack"]
      v1["Fifty-one cards"]
    f2["Goal"]
      v2["Not to be left with the odd queen"]
    f3["Skill"]
      v3["Keeping a straight face"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two to six here |
| Pack | Fifty-one cards |
| Goal | Not to be left with the odd queen |
| Skill | Keeping a straight face |

## The placard

Take a queen out of the pack, pair off the rest, and somebody is left holding the odd one. Eliza Leslie of Philadelphia printed the rules in 1831 in a book of amusements for girls. When boys played, she said, it should be called Old Bachelor.

It was not new. The Germans had Schwarzer Peter, Black Peter, whose rules are in a book of 1821, and the French vieux garçon. All of them may go back to an older tavern game, played to decide who paid for the drinks. In many countries whoever is left with Peter gets a smudge of soot or burnt cork on the face.

The name was a joke at the expense of unmarried women, and it has aged badly. The game has not: children still love it, because nobody wins and only one person loses.

## A turn

```mermaid
flowchart TD
    S(["One queen is left out, and the pairs are laid down"]) --> D["Take a card from the player on your right, unseen"]
    D --> P{"Does it make a pair?"}
    P -->|yes| L["Lay the pair down"] --> E
    P -->|no| E{"Is only the odd queen left?"}
    E -->|no| N["The next player draws"] --> D
    E -->|yes| X(["Whoever holds it is the Old Maid"])
```

Seats: You, West, East.

## The rules as played here

1. One queen is taken out of the pack, and all the other cards are dealt round. Everyone lays down the pairs they hold: two fives, two kings and so on. That leaves one queen with no partner, the Old Maid.
2. On your turn, take one card from the player on your right, without seeing it. If it makes a pair with a card of yours, the pair is laid down.
3. A player with no cards left is safe. There is no winner, only a loser: whoever is left at the end holding the Old Maid.
4. Black Peter (under Options) is the same game with a jack taken out, so that a black jack or a red one is left over: Peter.
5. It is all luck, and the Scribes have no better chance than you at any level.

**Source:** Old Maid as pagat.com gives it for a standard pack. Pairs are laid down for you, and you begin.

### Rule choices

- **Old Maid:** the queen of clubs is taken out and pairs are made by rank alone, as pagat.com has it for a standard pack; Leslie took out three queens and left one. Pairs are laid down for you, and whichever back you click, the card that comes away is chance.

### Game

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Old Maid | the default |
| Black Peter |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Players at one screen | 2 to 6, chosen under Options; each seat beyond yours goes to the Scribe or to a friend |
| Online with friends | Yes, at a table of 2 to 6, with 2 or more people on their own devices; the Scribe plays any seat no person takes (see [Online play](../online.md#choosing-how-many-sit-at-the-table)) |
| Undo | No |
| Hint | No |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/oldmaid-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/oldmaid-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

There is nothing to be good at. Which card comes away is decided by chance when it is taken, whichever back you point at, so the Scribe plays the same at every level.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** rules in Eliza Leslie's book for girls, 1831; Old Bachelor when boys play; Black Peter's rules in a German book of 1821; vieux garçon; probably from older gambling games in which the loser paid for the drinks; the smudge of soot or burnt cork **Source:** Wikipedia, Old maid (card game)
- **Claims:** one queen left out, pairs by rank, the draw from the next player **Source:** pagat.com, Old Maid

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/parlour.js`](../../src/rules/parlour.js) |
| Table presenter | [`src/hall/table-parlour.js`](../../src/hall/table-parlour.js) |
| 3D model | [`src/hall/build-parlour.js`](../../src/hall/build-parlour.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
