<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Teen Patti

**Wing VI · Games of the World** · traditional · India · three cards, seen or unseen

[← Sic Bo](sicbo.md) · [All games](README.md) · [Dou Dizhu →](doudizhu.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 2 to 6 players |
| Rules | Still played |
| How we know them | Still played |
| Family | [Cards](README.md#cards) |
| Exhibit id | `teenpatti`: `[librarium_archives start="teenpatti"]` |
| Game | **Ten deals** · Twenty deals |

## At a glance

```mermaid
mindmap
  root(("Teen Patti"))
    f0["Players"]
      v0["Two to six here"]
    f1["Pack"]
      v1["Fifty-two cards, three each"]
    f2["Best hand"]
      v2["Three aces"]
    f3["Goal"]
      v3["Win the pot, with the cards or without"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two to six here |
| Pack | Fifty-two cards, three each |
| Best hand | Three aces |
| Goal | Win the pot, with the cards or without |

## The placard

The name is Hindi for "three cards", and that is all you get. The rest is nerve. You need not even look at them: a player who bets blind pays half as much as one who has seen their cards, and the others have to guess what that confidence is worth.

It is nearly the same game as British three-card brag, and is generally thought to come from it, though nobody has shown when or how it crossed over. Many families play it at Diwali. It is also called Flush, or Flash.

Its best moment is the sideshow. When everyone left has seen their cards, a player may ask the one before them for it: the two compare hands in private, and the worse one folds without a word to the rest of the table.

## A turn

```mermaid
flowchart TD
    S(["Everyone puts in one chip: three cards each, unseen"]) --> T{"Your turn: look?"}
    T -->|"not yet"| B["Bet blind: the stake, or twice it"]
    T -->|"yes, or already"| C["Bet as seen: twice the stake, or four times"]
    T -->|fold| F
    C -->|"all have seen"| Q["You may ask for a sideshow: the worse hand folds"] --> F
    B --> F
    C --> F{"How many are left?"}
    F -->|"three or more"| N["The next player"] --> T
    F -->|two| H["Either may pay for a show"] --> W
    F -->|one| W(["The pot is won"])
```

Seats: You, West, North, East.

## The rules as played here

1. Everyone starts with 100 chips and puts one, the boot, into the pot before each deal. Three cards each, face down. Nobody looks at them yet.
2. On your turn, bet or fold. While you have not looked you are playing blind, and bet the stake, or twice it. You may look at your cards when your turn comes. From then on you are a seen player and pay double: twice the stake, or four times.
3. The stake begins at one chip. A blind bet becomes the new stake; so does half of a seen player's bet.
4. The hands, best first: a trio (three alike), a pure run (three in a row in one suit), a run, a colour (three of one suit), a pair, a high card. Ace, two, three is the best run, and then ace, king, queen.
5. When only two are left, either may pay for a show: the stake if you are blind, twice it if you have seen. You cannot ask for a show if you have seen your cards and the other player has not. The better hand takes the pot; if they are equal, whoever asked loses.
6. When everyone still in has seen their cards, you may bet the least you can and ask the player before you for a sideshow. If they agree, you two compare in private and the worse hand folds. If the hands are equal, the one who asked folds.
7. When the pot reaches 120, or a player bets their last chip, every hand still in is shown. After ten deals (or twenty), the most chips wins.

**Source:** Teen Patti as pagat.com gives it, with the ace, two, three run at the top. pagat allows any bet between the least and the most; here there are the two ends. The purse of 100, the pot limit, the show when a purse runs out and the number of deals are the hall's.

### Rule choices

- **Teen Patti:** after pagat.com, with ace, two, three as the best run. Bets are the least or the most allowed. The purse of 100 chips, the pot limit of 120 and the show when a purse runs out are the hall's.

### Game

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Ten deals | the default |
| Twenty deals |  |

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
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/teenpatti-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/teenpatti-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe does not look at its own cards until it says so, and plays blind only while the stake is one chip. After that it weighs its hand against all 22,100 others. Sharp assumes that players who have looked and stayed hold better hands than most, more so as the stake climbs, and asks more before it calls; now and then it bluffs. Fair allows for less, and Gentle guesses.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** "three cards"; Flush or Flash; almost the same as three-card brag; the sideshow **Source:** pagat.com, Teen Patti; Wikipedia, Teen patti

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/national.js`](../../src/rules/national.js) |
| Table presenter | [`src/hall/table-national.js`](../../src/hall/table-national.js) |
| 3D model | [`src/hall/build-national.js`](../../src/hall/build-national.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
