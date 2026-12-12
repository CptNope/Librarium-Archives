<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Vingt-et-un

**Wing IV · Printed Boards and Parlour Tables** · by 1611 CE · Spain and France, then England

[← The Game of the Goose](goose.md) · [All games](README.md) · [Ombre →](ombre.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 3 to 6 players |
| Rules | Rules survive in print |
| How we know them | Survive in print; still played as Pontoon and blackjack |
| Family | [Cards](README.md#cards) |
| Exhibit id | `vingtun`: `[librarium_archives start="vingtun"]` |
| Game | **Twelve deals** · Twenty-four deals |
| Suits drawn | French by default; the Pack switch redraws it in French, German, Swiss or Italian suits |

## At a glance

```mermaid
mindmap
  root(("Vingt-et-un (Twenty-one)"))
    f0["Pack"]
      v0["52 cards"]
    f1["Players"]
      v1["A banker against the rest"]
    f2["Aim"]
      v2["21, or nearer than the bank"]
    f3["Natural"]
      v3["Ace and a ten-card, paid double"]
    s["Rules"]
      sv["Rules survive in print"]
```

| | |
| --- | --- |
| Pack | 52 cards |
| Players | A banker against the rest |
| Aim | 21, or nearer than the bank |
| Natural | Ace and a ten-card, paid double |

## The placard

Twenty-one is older than its French name. A Spanish dictionary of 1611 names veinte y uno, and in Cervantes's story Rinconete y Cortadillo, written about 1601 and printed in 1613, two young card-sharps play veintiuna: the aim is to reach 21 without going over, and the ace counts one or eleven.

In France vingt-un was the fashion by 1768, when the Mercure de France called it very old all the same; it was played at the court of Louis XV and was said to be Napoleon's favourite. In England it appears on the stage in the 1770s and in Hoyle's Games Improved in 1800, and it became the British family game of Pontoon.

The table plays the rules printed in France in 1817, with Hoyle's passing of the bank to the first player dealt a natural. In America the English game became blackjack, a name that seems to have come from the Klondike gold rush of the 1890s; casinos made the bank the house's for good.

## A turn

```mermaid
flowchart TD
    S(["The punters stake 1 to 5 chips each"]) --> D["Two cards each, face down"]
    D --> N{"Naturals?"}
    N -->|"the banker's"| BN["Every punter pays double, but one with a natural too"] --> E
    N -->|"a punter's"| PN["Paid double at once"] --> P
    N -->|none| P["Each punter in turn: stick, or ask for a card"]
    P --> O{"Over 21?"}
    O -->|yes| L["Pay the stake to the bank at once"] --> Q
    O -->|no| Q{"Punters left to play?"}
    Q -->|yes| P
    Q -->|no| B["The banker turns up, and sticks or draws"]
    B --> BO{"The bank over 21?"}
    BO -->|yes| PA["The bank pays every punter still in"] --> E
    BO -->|no| C["Nearer 21 than the bank: paid the stake; further: pay it; a tie stands off"] --> E
    E{"Twelve deals played, or one player with every chip?"} -->|no| S
    E -->|yes| W(["The most chips wins"])
```

Seats: You, West, North, East.

## The rules as played here

1. Everyone starts with 50 chips. One player holds the bank, chosen by lot for the first deal; the others are punters, playing against the banker alone. Cards count their number, the court cards 10, and an ace 1 or 11 as you please.
2. Each punter stakes 1 to 5 chips. Then the banker deals everyone two cards, face down, one at a time.
3. Twenty-one in two cards, an ace and a ten or a court card, is a natural (vingt-un d'emblée), shown at once. A punter's natural is paid double by the banker. A banker's natural takes double from every punter, except one who has a natural too: between those two nothing changes hands, and the deal is over.
4. Then each punter in turn, from the banker's left, sticks or asks for another card, as many as they like. A punter who goes over 21 shows their cards and pays their stake to the bank at once.
5. Last, the banker turns up its cards and sticks or draws. If the banker goes over 21, it pays every punter still in. Otherwise each punter with a higher count is paid their stake, and each with a lower count pays the banker; a tie stands off, and nothing changes hands.
6. With Natural takes the bank on (under Options), as Hoyle has it, the first punter to hold a natural takes the bank at the next deal; with it off, the bank passes to the left after every deal. A banker with no chips left gives it up.
7. After twelve deals (or twenty-four), or when one player has every chip, the most chips wins.

**Source:** After the French rules of 1817 (the Petite Académie des Jeux) and Hoyle's Games of 1800, as the Wikipedia article Twenty-one (card game) gives them. The stakes of 1 to 5, the purse of 50, the number of deals and the choice of the first banker by lot are the hall's; the bank passes to the first punter dealt a natural, as in Hoyle, which can be changed under Options.

### Rule choices

- **Vingt-et-un:** the French rules of 1817, with Hoyle's passing of the bank (1800). A 52-card pack; the court cards count 10, an ace 1 or 11. Every punter stakes 1 to 5 chips; the banker, chosen by lot, then deals two cards each, one at a time. A natural (ace and ten-card) is paid double at once; a banker's natural takes double from every punter except one with a natural, between whom nothing changes hands. Each punter sticks or draws in turn, and one who goes over 21 pays at once; the banker then turns up and plays: over 21, it pays every punter still in; otherwise it pays each higher hand and is paid by each lower one, and a tie stands off (in both the French rules and Hoyle). The first punter with a natural takes the bank at the next deal, or, with that rule off under Options, the bank passes to the left every deal. Each player starts with 50 chips; twelve or twenty-four deals. Later additions, such as the five-card trick of Pontoon and the doubling and splitting of blackjack, are left out.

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
| Natural takes the bank | on |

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
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/vingtun-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/vingtun-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Games with hidden cards and tiles:** As a punter it stakes little, since a punter loses on average: the punters play first, and one who goes over has lost before the banker plays. Fair stakes 1 or 2, Sharp 1, unless it is well behind near the end, when it stakes all it may. It draws to 16 and on a soft 17 (Gentle at a guess); Sharp deals out the banker's hand many times from the cards it has not seen and draws when that wins more. As banker it sticks at 17; Sharp weighs sticking against one more card, against the hands still in, each dealt out as one that would have stood

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** *veinte y uno* named in a Spanish dictionary of 1611; Cervantes's *Rinconete y Cortadillo*, written about 1601 and printed in 1613, where two card-sharps play *veintiuna*, the aim 21 without going over and the ace one or eleven; *vingt-un* fashionable but "very old" in the *Mercure de France*, 1768; played at Louis XV's court; reputedly Napoleon's favourite; in a comedy of the 1770s–80s in England and in Hoyle's of 1800; the French rules of 1817; Pontoon; blackjack named in the Klondike gold rush, 1896–99 **Source:** Wikipedia, Twenty-one (card game), after Parlett and Depaulis

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/vingtun.js`](../../src/rules/vingtun.js) |
| Table presenter | [`src/hall/table-vingtun.js`](../../src/hall/table-vingtun.js) |
| 3D model | [`src/hall/build-vingtun.js`](../../src/hall/build-vingtun.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
