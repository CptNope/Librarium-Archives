<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Truco

**Wing VI · Games of the World** · traditional · Argentina and Uruguay · from the truc of eastern Spain

[← Liar's Dice](dudo.md) · [All games](README.md) · [Generala →](generala.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Cards](README.md#cards) |
| Exhibit id | `truco`: `[librarium_archives start="truco"]` |
| Game | **To 15** · To 30 |
| Suits drawn | Italian (Latin) suits by default; the Pack switch redraws it in French, German, Swiss or Italian suits |

## At a glance

```mermaid
mindmap
  root(("Truco"))
    f0["Players"]
      v0["Two here; four or six in partnerships"]
    f1["Pack"]
      v1["Forty Spanish cards"]
    f2["Best card"]
      v2["The ace of swords"]
    f3["Win"]
      v3["15 points, or 30"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two here; four or six in partnerships |
| Pack | Forty Spanish cards |
| Best card | The ace of swords |
| Win | 15 points, or 30 |

## The placard

Three cards, a run of dares, and a great deal of talk. Truco is perhaps the favourite card game of Argentina, and Uruguay has its own rules for it. It is played with a Spanish pack and often scored in dried beans. The cards matter less than the voice: you can win a hand with nothing, by saying "truco" as if you meant it.

It comes from truc, or truque, of Valencia, Catalonia and the Balearic Islands, and crossed the Atlantic with the Spanish pack. Newspapers sometimes trace it to the Arab world of 1440, but we have found nothing to show for that. Jorge Luis Borges put a poem called "El truco" in his first book, in 1923.

There are two bets in every hand. The envido is on the two best cards of one suit; the truco is on the tricks. Each can be raised, and neither ever has to be honest. With partners there are winks and grimaces to pass on what you hold, all of them within the rules.

## A turn

```mermaid
flowchart TD
    S(["Three cards each"]) --> P["Play a card, or bet"]
    P -->|"envido, before your first card"| E["Accepted: the better envido scores. Refused: the caller does"] --> P
    P -->|truco| T{"Quiero?"}
    T -->|"yes, or raise"| V["The hand is worth 2, 3 or 4"] --> P
    T -->|no| W
    P -->|"both have played"| K{"Two tricks won?"}
    K -->|no| P
    K -->|yes| W["The winner scores what the hand is worth"]
    W --> G{"15 points?"}
    G -->|"no: deal again"| S
    G -->|yes| X(["The game is won"])
```

## The rules as played here

1. A forty-card Spanish pack and three cards each. The best two of three tricks win the hand, for one point, or more if someone says truco. The first to 15 wins (or 30, under Options).
2. Four cards beat all others, in this order: the ace of swords, the ace of batons, the seven of swords, the seven of coins. Then come the threes, twos, the other two aces, kings, knights, knaves, the other two sevens, sixes, fives and fours. Suits do not matter, and nobody has to follow.
3. Equal cards tie the trick. If one trick is tied, whoever wins the first trick that is not tied wins the hand; if all three are, the player who led to the first (the mano) wins it.
4. Truco: on your turn you may say truco, to make the hand worth 2. The other player says quiero (accept), no quiero (refuse, and you score 1), or raises: retruco makes it 3 and vale cuatro 4. Only the player who last accepted may raise again.
5. Envido is a bet on two cards of one suit: 20 and their numbers added up, court cards counting nothing. (With no two alike, it is your highest number.) It must be called before you play your first card, and it may be called in answer to a truco, which then waits. Envido is worth 2 and real envido 3 more; falta envido is worth all that the player in the lead still needs to win the game. Refusing gives the caller 1, or whatever had been accepted before. If you are level, the mano wins.
6. Most of truco is bluff. Say truco with nothing, now and then, and see who believes you.

**Source:** Argentine truco for two, without flor, by the rules at pagat.com. Real envido may be called once. Going to the deck gives the other player what the hand is worth at the time. Both hands are laid down at the end of each deal, which is the hall's: at a real table only the winner of the envido has to show.

### Rule choices

- **Truco:** Argentine truco for two, after pagat.com, without flor. Real envido may be called once. Both hands are laid down at the end of every deal, where a real table shows only the winner's envido. Four and six play it in partnerships, with signals, which are left out.

### Game

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| To 15 | the default |
| To 30 |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | No |
| Saved and resumed | Yes |
| Pack switch | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/truco-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/truco-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe bets on two chances, both reckoned from hands dealt at random for you: of having the better envido, and of winning the tricks. At Sharp it takes your bets as news about your cards, answers by the odds the points give, and bluffs now and then. Fair never bluffs, so its truco means something. Gentle answers with a good deal of guesswork.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** from truc of Valencia, Catalonia and the Balearic Islands; Argentina's and Uruguay's rules, the signals between partners **Source:** Wikipedia, Truco; pagat.com, Truco
- **Claims:** the poem "El truco" in *Fervor de Buenos Aires*, 1923 **Source:** the book's contents, as listed by Spanish-language sources

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/parlour.js`](../../src/rules/parlour.js) |
| Table presenter | [`src/hall/table-parlour.js`](../../src/hall/table-parlour.js) |
| 3D model | [`src/hall/build-parlour.js`](../../src/hall/build-parlour.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
