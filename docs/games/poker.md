<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Poker

**Wing V · The Modern Board Game** · draw poker by 1850 CE · New Orleans and the Mississippi

[← The Mansion of Happiness](mansion.md) · [All games](README.md) · [Euchre →](euchre.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 3 to 6 players |
| Rules | Rules survive in print |
| How we know them | Still played |
| Family | [Cards](README.md#cards) |
| Exhibit id | `poker`: `[librarium_archives start="poker"]` |
| Game | **Twelve deals** · Twenty-four deals |
| Suits drawn | French by default; the Pack switch redraws it in French, German, Swiss or Italian suits |

## At a glance

```mermaid
mindmap
  root(("Poker (Draw Poker)"))
    f0["Pack"]
      v0["52 cards"]
    f1["Hand"]
      v1["Five cards, one draw"]
    f2["Players"]
      v2["Three to six here"]
    f3["First printed"]
      v3["Draw poker, 1850"]
    s["Rules"]
      sv["Rules survive in print"]
```

| | |
| --- | --- |
| Pack | 52 cards |
| Hand | Five cards, one draw |
| Players | Three to six here |
| First printed | Draw poker, 1850 |

## The placard

Poker grew up in New Orleans and on the Mississippi steamboats. Two men who saw it early, the actor Joe Cowell and the reformed gambler Jonathan H. Green, show it well in use by 1829, as a game for four players with twenty cards: the aces down to the tens, five to each, no draw, and a bet on the best hand.

Through the 1830s and 1840s it took up the full pack of 52 and the flush, and at the end of that time the draw: after a first round of betting, each player could throw away cards and draw new ones before betting again. Draw poker is first mentioned in print in the American edition of Bohn's New Handbook of Games in 1850. The straight was added a little later; The American Hoyle of 1864 has it, and stud poker too.

By 1875 the American Hoyle gave jackpots and other forms beside draw, and in 1905 R. F. Foster's Practical Poker set the game down as it was then played. Through every change the heart of it stayed the same: the cards are dealt, but the pot goes to whoever bets best, and the best hand need never be shown if nobody dares to call.

> The table plays draw poker of the 1870s with fixed bets: everyone antes 1, bets are 2 before the draw and 4 after, three raises a round at most, and a draw of up to three cards. Players set their own limits, then as now; these are the hall's, and under Options you can draw up to five or bet 5 and 10.

## A turn

```mermaid
flowchart TD
    A(["Everyone antes 1; five cards each"]) --> B["Betting from the dealer's left: check or bet 2; fold, call or raise"]
    B --> F{"Only one player left in?"}
    F -->|yes| W["That player takes the pot, unseen"]
    F -->|no| D["The draw: throw up to three cards and draw as many, or stand pat"]
    D --> C["Betting again, in 4s"]
    C --> G{"Only one player left in?"}
    G -->|yes| W
    G -->|no| S["The showdown: the best hand wins the pot, and each side pot"]
    S --> N{"Twelve deals played, or one player with every chip?"}
    W --> N
    N -->|no| A
    N -->|yes| X(["The most chips wins"])
```

Seats: You, West, North, East.

## The rules as played here

1. Each player starts with 50 chips and antes 1 into the pot before every deal. Five cards each, face down.
2. The first round of betting begins at the dealer's left. Check while nobody has bet, or bet 2; after a bet, fold, call it, or raise by 2. At most three raises a round. A player who cannot cover a bet may call with all they have left. (With Bets of 5 and 10 on, under Options, the bets are 5 here and 10 after the draw.)
3. Then the draw: in turn, each player still in throws away up to three cards (five, with Draw up to five on) and is dealt as many new ones. Click the cards to throw, then Draw; or Stand pat.
4. A second round of betting, now in 4s. Then the showdown: the best hand wins the pot. If everyone else folds, the last player in takes it without showing.
5. The hands, best first: a straight flush, fours, a full house, a flush, a straight (the ace high or low), threes, two pairs, one pair, the highest card. Suits are all equal; a tie splits the pot.
6. After twelve deals (or twenty-four), or when one player has every chip, the most chips wins.

**Source:** Draw poker as the American Hoyle of 1875 and R. F. Foster's Practical Poker (1905) give it, with Wikipedia and David Parlett's pagat.com for its history. Everyone antes, the bets are fixed at 2 and 4 with three raises a round, and the draw is at most three cards: those are the hall's choices, from among the many limits players set, and the draw and the bets can be changed under Options.

### Rule choices

- **Poker** is draw poker as the American Hoyle of 1875 and R. F. Foster's *Practical Poker* (1905) give it: a 52-card pack, five cards each, a round of betting, one draw and a second round, the hands from a straight flush down to the highest card, the ace high or low in a straight, no wild cards. The limits are the hall's: everyone antes 1 each deal, bets and raises are 2 before the draw and 4 after with three raises a round, a draw of at most three cards, and 50 chips each for twelve deals (or twenty-four). Two can be changed under Options: Draw up to five (the older rule; if the pack runs out, the cards already thrown are shuffled to make more), and Bets of 5 and 10. A player who cannot cover a bet calls with what is left and plays for the main pot only; side pots go to the best hand among those who put that much in. Jackpots (opening only on a pair of jacks or better) are not played.

### Game

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Twelve deals | the default |
| Twenty-four deals |  |

### Rules you can turn on or off

Each is a button under Options. Changing one restarts the game.

| Rule | Default |
| --- | --- |
| Draw up to five | off |
| Bets of 5 and 10 | off |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Players at one screen | 3 to 6, chosen under Options; each seat beyond yours goes to the Scribe or to a friend |
| Online with friends | Yes, at a table of 3 to 6, with 2 or more people on their own devices; the Scribe plays any seat no person takes (see [Online play](../online.md#choosing-how-many-sit-at-the-table)) |
| Undo | No |
| Hint | No |
| Saved and resumed | Yes |
| Pack switch | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/poker-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/poker-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Games with hidden cards and tiles:** Works out its chance of winning the pot by dealing out the unseen cards many times: the others' hands at random (at Fair and Sharp, only hands that would have drawn as many cards as each player did), then the draw still to come and the showdown. It bets or raises when that chance is well above its share of the table, calls when the pot pays for the risk, and otherwise checks or folds. At the draw it keeps a pair, two pairs or threes, four to a flush or an open straight, and stands pat on anything better. Gentle deals out few hands, guesses wide and seldom raises; Sharp deals out more, and now and then bluffs after standing pat against one player.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** grew up in New Orleans and on the Mississippi steamboats; Joe Cowell and Jonathan H. Green show it well in use by 1829, a game for four with twenty cards (ace to ten), five each, no draw; the 52-card pack and the flush through the 1830s and 1840s, the draw at the end of that time; draw poker first mentioned in print in the American edition of Bohn's New Handbook of Games, 1850; the straight and stud poker in the American Hoyle of 1864; jackpots by 1875; R. F. Foster's Practical Poker, 1905 **Source:** pagat.com, A History of Poker; parlettgames.uk, The History of Poker; Wikipedia, History of poker

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/poker.js`](../../src/rules/poker.js) |
| Table presenter | [`src/hall/table-poker.js`](../../src/hall/table-poker.js) |
| 3D model | [`src/hall/build-poker.js`](../../src/hall/build-poker.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
