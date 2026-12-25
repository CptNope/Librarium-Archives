<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Dou Dizhu

**Wing VI · Games of the World** · 20th century CE · China · fight the landlord

[← Teen Patti](teenpatti.md) · [All games](README.md) · [Makruk →](makruk.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 3 players |
| Rules | Still played |
| How we know them | Still played |
| Family | [Cards](README.md#cards) |
| Exhibit id | `doudizhu`: `[librarium_archives start="doudizhu"]` |
| Game | **Four deals** · Eight deals |

## At a glance

```mermaid
mindmap
  root(("Dou Dizhu"))
    f0["Players"]
      v0["Three"]
    f1["Pack"]
      v1["Fifty-four cards, with both jokers"]
    f2["Goal"]
      v2["Be first out of cards"]
    f3["Strongest play"]
      v3["The rocket: both jokers"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Three |
| Pack | Fifty-four cards, with both jokers |
| Goal | Be first out of cards |
| Strongest play | The rocket: both jokers |

## The placard

One player is the landlord, with twenty cards and the lead. The other two are peasants with seventeen each, and they win or lose together. The name, "fight the landlord", goes back to the land reform of the 1950s, when peasants were urged to rise against the people who owned their fields.

The game is said to have begun in Hubei, though some accounts say Anhui. In the last few decades it has spread all over China, and it is played by millions online. In 2016 the national sports body published rules for tournaments.

It is a climbing game: whatever is led, a pair or a run of eight, must be beaten by more of the same or let go. Four of a kind is a bomb, the two jokers are a rocket, and each one doubles the stakes. The peasants may not talk, so the art lies in passing at the right moment. Computer scientists use it to test programs that must cooperate without seeing everything.

## A turn

```mermaid
flowchart TD
    S(["Seventeen cards each, three on the table"]) --> B["Bid 1, 2 or 3, or pass"]
    B -->|"nobody bids"| S
    B --> L["The highest bidder is the landlord, takes the three and leads"]
    L --> P{"Can you beat it with the same kind of play?"}
    P -->|"play, bomb or rocket"| O{"Out of cards?"}
    P -->|pass| Q{"Two passes in turn?"}
    Q -->|no| P
    Q -->|"yes: the last to play leads"| P
    O -->|no| P
    O -->|yes| X(["The landlord, or the other two, win the bid, doubled for each bomb"])
```

Seats: You, West, East.

## The rules as played here

1. Three players and fifty-four cards, with both jokers. The cards rank from the three, the lowest, up to the ace; then the two, the black joker and the red joker. Suits do not matter. Each player has seventeen, and three lie face down.
2. In turn, bid 1, 2 or 3, higher than the last bid, or pass. The highest bidder is the landlord, takes the three cards, and plays alone against the other two. If nobody bids, the cards are dealt again.
3. The landlord leads. Lead a single card, a pair, a triplet (alone, or with one more card or a pair), a run of five or more, three or more pairs in a row, or two or more triplets in a row (with a card each, or a pair each). Runs stop at the ace. Four alike may also go with two different cards, or two different pairs.
4. The next player must pass or beat it with the same kind of play, of the same number of cards and higher. You may pass now and play later. When two players pass in turn, whoever played last leads again.
5. Four of a kind on their own are a bomb: they beat anything but a higher bomb. Both jokers together are the rocket, and beat everything.
6. The first to run out of cards ends the deal. If it is the landlord, each of the others pays the bid; if it is either of the others, the landlord pays the bid to each. Every bomb and rocket played doubles it. It doubles again if the landlord wins before the others play a card, or loses having played only once.
7. Click cards to choose them, then press Play; or press one of the plays suggested.

**Source:** The three-player game as pagat.com gives it. The three cards are shown to everyone when the landlord takes them, as many players do now. Playing four or eight deals and adding up the scores is the hall's choice.

### Rule choices

- **Dou Dizhu:** the three-player game after pagat.com. The landlord's three cards are shown to all. The four-player game with two packs is left out.

### Game

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Four deals | the default |
| Eight deals |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 or 3 people, on their own devices; the Scribe plays any seat left over (see [Online play](../online.md#tables-for-three-or-four)) |
| Undo | No |
| Hint | No |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/doudizhu-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/doudizhu-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe counts how few plays would empty its hand, and tries not to break that up. The two peasants work together at every level: neither beats the other without a reason, and one will lead low for a partner with a single card left. Sharp also deals the unseen cards forty ways and plays each out before it moves. It remembers what has been played, and does not look at your hand.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** said to be from Hubei; popular over the last decades; tournament rules of 2016 **Source:** pagat.com, Dou Dizhu
- **Claims:** the name and the land reform of the 1950s; Anhui as another place of origin **Source:** Wikipedia, Dou dizhu, and its talk page
- **Claims:** millions of players; a test for programs that must cooperate **Source:** Zha and others, *DouZero* (arXiv 2106.06135)

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/national.js`](../../src/rules/national.js) |
| Table presenter | [`src/hall/table-national.js`](../../src/hall/table-national.js) |
| 3D model | [`src/hall/build-national.js`](../../src/hall/build-national.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
