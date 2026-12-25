<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Canasta

**Wing V · The Modern Board Game** · 1939 CE · Uruguay · the basket

[← Spades](spades.md) · [All games](README.md) · [Kalah →](kalah.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Cards](README.md#cards) |
| Exhibit id | `canasta`: `[librarium_archives start="canasta"]` |
| Game | **One hand** · To 5,000 |

## At a glance

```mermaid
mindmap
  root(("Canasta"))
    f0["Players"]
      v0["Two here; four in partnerships"]
    f1["Pack"]
      v1["Two packs and four jokers: 108 cards"]
    f2["Goal"]
      v2["Melds of seven or more"]
    f3["Win"]
      v3["5,000 points, or one hand"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two here; four in partnerships |
| Pack | Two packs and four jokers: 108 cards |
| Goal | Melds of seven or more |
| Win | 5,000 points, or one hand |

## The placard

Two bridge partners in Montevideo, the lawyer Segundo Santos and the architect Alberto Serrato, wanted a game that took less time than bridge and was as absorbing. What they made was a rummy with two packs, wild cards, and a pile that could swing the whole hand. Canasta means basket.

The usual date is 1939, though one history of playing cards puts it nearer 1947. It spread through South America, reached the United States about 1949, and for a few years was the craze of the age. The inventors never patented it, and earned nothing from it.

It left a mark on the pack itself. Canasta needs four jokers, and from about 1950 card makers began to put two in every pack where there had been one.

## A turn

```mermaid
flowchart TD
    S(["Your turn"]) --> D["Draw two cards, or take the pile"]
    D --> R["Any red three is laid down and replaced"]
    R --> M["Lay down melds, or add to yours"]
    M --> F{"Your first melds?"}
    F -->|"yes: they must come to 50"| M
    F -->|"no, or enough"| O{"Two canastas, and rid of every card?"}
    O -->|no| C["Discard a card"] --> E{"Stock gone?"}
    E -->|no| N["The other player's turn"] --> S
    E -->|yes| X
    O -->|yes| X(["The hand is counted"])
```

## The rules as played here

1. Two packs with four jokers: 108 cards, fifteen each. On your turn draw two cards from the stock, or take the whole pile. Lay down melds if you can, and then discard one card.
2. A meld is three or more cards of one rank. Jokers and twos are wild: a meld needs two real cards at least, and may have three wild ones at most. You have one meld of each rank and may add to it on any turn. Seven cards or more in a meld make a canasta: natural with no wild cards, mixed with some.
3. Your first melds must come to 50 points between them, all in one turn (90 once your score is 1,500, 120 from 3,000, and 15 if it is below nothing). Jokers count 50, aces and twos 20, kings to eights 10, sevens to fours 5. Until they do, you may take them back.
4. To take the pile you must use its top card at once, with a pair of that rank from your hand, or, if the pile is not frozen, with one and a wild card, or on a meld you already have. The pile is frozen for you until you have melded, and for both players while it holds a wild card or a red three: then only a real pair will do.
5. A red three is laid down at once and replaced: 100 points each, 800 for all four, but against you if you have not melded. A black three on the pile stops the next player from taking it. Black threes are melded only as you go out.
6. To go out you need two canastas. Going out is worth 100, or 200 if you had laid nothing down before that turn. A natural canasta is worth 500, a mixed one 300. Add the cards you melded, and take away those still in your hand. The hand also ends when the stock runs out.
7. Play one hand, or on to 5,000.

**Source:** Classic canasta for two, as pagat.com gives it. If nobody has 5,000 after twelve hands the higher score wins: that, and the game of one hand, are the hall's. A player with the stock gone may still take the pile, or end the hand.

### Rule choices

- **Canasta:** classic canasta in its form for two, after pagat.com: fifteen cards, two drawn at a time, and two canastas to go out. One hand is the default. A game to 5,000 stops after twelve hands. Four-handed play in partnerships is left out.

### Game

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| One hand | the default |
| To 5,000 |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | No |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/canasta-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/canasta-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The levels follow the same plan: natural melds first, wild cards kept to finish a canasta, and a discard that is least use to you. Sharp counts how many of each rank are still unseen before it lets one go, and leaves small piles alone, which won it 63 games in 100 against Fair. Gentle throws cards away without much thought.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** Segundo Santos, lawyer, and Alberto Serrato, architect; Montevideo, 1939; quicker than bridge; never patented; the United States about 1949 **Source:** Wikipedia, Canasta; pagat.com; Google Arts & Culture (The Strong)
- **Claims:** the date about 1947; two jokers in a pack from about 1950 **Source:** World of Playing Cards, Canasta

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/national.js`](../../src/rules/national.js) |
| Table presenter | [`src/hall/table-national.js`](../../src/hall/table-national.js) |
| 3D model | [`src/hall/build-national.js`](../../src/hall/build-national.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
