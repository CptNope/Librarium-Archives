<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Nain Jaune

**Wing IV · Printed Boards and Parlour Tables** · 1760 CE · France · the Yellow Dwarf

[← Whist](whist.md) · [All games](README.md) · [Patience →](patience.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 3 to 8 players |
| Rules | Rules in print since 1760 |
| How we know them | Still played |
| Family | [Cards](README.md#cards) |
| Exhibit id | `nainjaune`: `[librarium_archives start="nainjaune"]` |
| Game | **A deal each** · Two deals each |
| Suits drawn | French by default; the Pack switch redraws it in French, German, Swiss or Italian suits |

## At a glance

```mermaid
mindmap
  root(("Nain Jaune"))
    f0["Pack"]
      v0["52 cards, aces low"]
    f1["Players"]
      v1["Three to eight, four here"]
    f2["Board"]
      v2["Ten ♦, Jack ♣, Queen ♠, King ♥, and the Dwarf, 7 ♦"]
    f3["Win"]
      v3["Most counters after a deal each"]
    s["Rules"]
      sv["Rules in print since 1760"]
```

| | |
| --- | --- |
| Pack | 52 cards, aces low |
| Players | Three to eight, four here |
| Board | Ten ♦, Jack ♣, Queen ♠, King ♥, and the Dwarf, 7 ♦ |
| Win | Most counters after a deal each |

## The placard

Nain jaune, the yellow dwarf, takes its name from Madame d'Aulnoy's fairy tale Le Nain jaune (1698), and its Dwarf is the seven of diamonds in the middle of the board. Its rules were first printed in the periodical L'Avantcoureur in October and November 1760, as a game from Lorraine; a story ties it to Nicolas Ferry, called Bébé, the dwarf at the court of Stanislas, Duke of Lorraine.

It is a cousin of the English Pope Joan, just back along this wing: both are games of stops, played on a board of compartments, where the cards run in sequence until nobody can go on. Pope Joan is the older on record (it is mentioned in English in 1732), and it grew three more wells, Matrimony, Intrigue and Game. Which game borrowed from which, nobody knows.

The first rules had runs in suit and permanent stops called hocs. The simpler game in the Encyclopédie méthodique of 1789 is the one still played. It went out of fashion under the Second Empire, came back between the wars, and is a classic French family game today.

> The rules played in France since 1789. Runs go up the ranks in any suit; the 1760 game, with runs in suit, is told here but not played.

## A turn

```mermaid
flowchart TD
    B(["Everyone stakes 1 to 5 on the board; the cards dealt round three to eight, the rest to the talon"]) --> L["Start a run with any card"]
    L --> R["Go on up the ranks in any suit while you can; an honour takes its compartment"]
    R --> O{"Out of cards?"}
    O -->|no| K{"A king, or a rank nobody holds?"}
    K -->|yes| L
    K -->|no| S["Sans: the first player to the left with the next rank goes on"] --> R
    O -->|yes| P["The others pay for every card left; an honour still held pays its compartment again; out at the first turn is an Opera, which sweeps the board"]
    P --> G{"A deal each played, or someone cannot stake?"}
    G -->|no| B
    G -->|yes| E(["Most counters wins"])
```

Seats: You, West, North, East.

## The rules as played here

1. Four players with 120 counters each, and a board of five compartments: the ten of diamonds, the jack of clubs, the queen of spades and the king of hearts in the corners, and the seven of diamonds, the Yellow Dwarf, in the middle. At every deal each player stakes 1 on the Ten, 2 on the Jack, 3 on the Queen, 4 on the King and 5 on the Dwarf. Stakes nobody wins stay for the next deal.
2. Twelve cards each from a full pack, aces low; the four left over are the talon, which nobody plays. Three to eight can play, chosen in Options: 15 cards each for three, 9 for five, 8 for six, 7 for seven and 6 for eight.
3. The player left of the dealer plays any card, then goes on up the ranks in any suit, the ace, then a two, then a three, for as long as they can. When they cannot, they say "sans" (without) the next rank, and the first player to their left who holds it carries on. A king always ends the run, and so does a rank nobody holds: then the last to play starts a new run with any card.
4. Play one of the five honours and take its compartment.
5. The first to play their last card wins the deal. Every other player pays them what is left in hand: 10 for each court card, 1 for an ace, the number for the rest. Whoever is still holding an honour also pays its compartment as much again. To play out your whole hand at your first turn, before anyone else plays, is an Opera: you also sweep the board.
6. After a deal each (or two), or when someone cannot stake, whoever has most counters wins.

**Source:** Nain Jaune as played since the Encyclopédie méthodique (1789), after Wikipedia's account of the modern rules and David Parlett. The 1760 rules, with runs in suit and the stops called hocs, are told on the placard.

### Rule choices

- **Nain Jaune:** the rules of the *Encyclopédie méthodique* (1789), as Wikipedia gives the modern game: every player stakes 1 to 5 on the five compartments at each deal (the ten of diamonds, the jack of clubs, the queen of spades, the king of hearts and the Dwarf, the seven of diamonds); 15, 12, 9, 8, 7 or 6 cards each for three to eight players, the rest a talon nobody plays. Runs go up the ranks in any suit; a player who holds the next rank must play it, and when they are sans it, the first player to their left who holds it goes on; a king, or a rank nobody holds, ends the run. The first out is paid the pips left in every hand (courts 10), and an honour still held pays its compartment as much again (*bête*); out at the first turn is an Opera, which sweeps the board. A deal each (or two), or until someone cannot stake; 120 counters each. The 1760 game, with runs in suit, stops called hocs and only the dealer staking, is told on the placard but not played. Sources differ on the queen's and the king's suits; the hall follows the French ones.

### Game

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| A deal each | the default |
| Two deals each |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Players at one screen | 3 to 8, chosen under Options; each seat beyond yours goes to the Scribe or to a friend |
| Online with friends | Yes, at a table of 3 to 8, with 2 or more people on their own devices; the Scribe plays any seat no person takes (see [Online play](../online.md#choosing-how-many-sit-at-the-table)) |
| Undo | No |
| Hint | No |
| Saved and resumed | Yes |
| Pack switch | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/nainjaune-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/nainjaune-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Method:** Sampling the unseen cards: deals what it cannot see at random and plays each deal out, as Tarocchi's Sharp does; Poker, against hands that drew as many cards; Vingt-et-un, dealing out the banker's hand. See [the Scribe](../scribe.md).

**Games with hidden cards and tiles:** Starts the run its hand can play furthest, honours first, and plays its follow cards with it. Sharp deals the unseen hands many times and plays each start out

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** Named after Madame d'Aulnoy's fairy tale *Le Nain jaune* (1698); the Dwarf the seven of diamonds; rules first printed in *L'Avantcoureur*, 27 October and 3 November 1760, as a game from Lorraine; the story of Nicolas Ferry, "Bébé", at the court of Stanislas; a game of stops (hocs) like Pope Joan, which is mentioned in English in 1732; the simpler rules of the *Encyclopédie méthodique* (1789) the ones still played; out of fashion under the Second Empire, back between the wars, a classic French family game **Source:** Wikipedia, Nain Jaune (citing *L'Avantcoureur*, the *Encyclopédie méthodique*, Lacombe 1792, Parlett, Theimer); David Parlett, Pope Joan

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/nainjaune.js`](../../src/rules/nainjaune.js) |
| Table presenter | [`src/hall/table-card-room-7.js`](../../src/hall/table-card-room-7.js) |
| 3D model | [`src/hall/build-card-room-7.js`](../../src/hall/build-card-room-7.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
