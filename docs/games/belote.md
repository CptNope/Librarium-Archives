<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Belote

**Wing V · The Modern Board Game** · 1921 CE · France · the jack and the nine of trumps

[← Gin Rummy](gin.md) · [All games](README.md) · [Contract Bridge →](bridge.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 4 players |
| Rules | Still played |
| How we know them | Still played |
| Family | [Cards](README.md#cards) |
| Exhibit id | `belote`: `[librarium_archives start="belote"]` |
| Game | **To 500** · To 1,000 |
| Suits drawn | French by default; the Pack switch redraws it in French, German, Swiss or Italian suits |

## At a glance

```mermaid
mindmap
  root(("Belote"))
    f0["Players"]
      v0["Four, in two partnerships"]
    f1["Pack"]
      v1["Thirty-two cards"]
    f2["Best card"]
      v2["The jack of trumps, 20 points"]
    f3["Points"]
      v3["162 in a deal"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Four, in two partnerships |
| Pack | Thirty-two cards |
| Best card | The jack of trumps, 20 points |
| Points | 162 in a deal |

## The placard

France has played cards for six centuries, and its favourite game is only about a century old. The first two books of rules for belote were printed in Paris in 1921. Both call it a newcomer, and one says it was not much in vogue. By the Second World War it was among the most popular card games in the country.

It has relatives all round it. In klaverjas in the Netherlands, jass in Switzerland and the klaberjass of Jewish card players, the jack and the nine of trumps leap over the ace in just the same way. A Dutch book of 1821 already describes a game of the family.

The name is also a call. A player with the king and queen of trumps says "belote" on playing the first of them and "rebelote" with the second. In everyday French, "rebelote" now means "here we go again".

## A turn

```mermaid
flowchart TD
    S(["Five cards each, and one turned up"]) --> B{"Does anyone take it?"}
    B -->|"take, or name another suit"| D["The rest are dealt: eight each"]
    B -->|"all pass twice"| N["The next player deals"] --> S
    D --> P["Play to a trick; runs and fours are called at the first"] --> T{"Eight tricks?"}
    T -->|no| P
    T -->|yes| C{"Did the takers make at least as many points?"}
    C -->|yes| Y["Both sides score"] --> G
    C -->|no| Z["Dedans: the other side scores 162 and all the calls"] --> G{"500 points?"}
    G -->|no| N
    G -->|yes| X(["The game is won"])
```

Seats: You, West, North, East.

## The rules as played here

1. You sit South and North is your partner; West and East play against you. The pack is thirty-two cards, sevens to aces, and the play goes round to the right, as in France. Each player has five cards, and one is turned up.
2. Making trumps: in turn, each player may take the turned card, making its suit trumps, or pass. If all four pass, each in turn may name another suit. If all pass again, the next player deals. When someone has taken, the deal is finished: eight cards each.
3. In trumps the jack is highest (20 points), then the nine (14), ace 11, ten 10, king 4, queen 3, eight and seven. In other suits: ace 11, ten 10, king 4, queen 3, jack 2, then nine, eight and seven.
4. Follow suit. When trumps are led, play a higher one if you can. If you cannot follow, you must trump, and higher than any trump already there if you can, unless your partner is winning the trick: then play what you like. The last trick is worth 10 more, which makes 162; all eight tricks make 252.
5. Runs and fours are called at the first trick. A run of three in a suit is worth 20, four 50, five or more 100; four jacks 200, four nines 150, four aces, tens, kings or queens 100. Only the side with the best of them scores, and it scores all it has. The king and queen of trumps in one hand are the belote: always 20.
6. The side that took must make at least as many points as the other. If it does, both sides score. If not, it is dedans: the other side scores 162 and everything called. The first side to 500 (or 1,000) wins.

**Source:** French belote as pagat.com gives it. The cards are shuffled for each deal, where French players only cut them. Runs and fours are called for you. If both sides reach the target on the same deal, the higher score wins; pagat calls that a draw. The game to 500 is the hall's shorter one.

### Rule choices

- **Belote:** the French game after pagat.com. The cards are shuffled, where French players only cut them; runs and fours are called for you; the takers win a tie; and if both sides pass the target on one deal the higher score wins. The game to 500 is the hall's.

### Game

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| To 500 | the default |
| To 1,000 |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 to 4 people, on their own devices; the Scribe plays any seat left over, and a friend sits as your partner or an opponent (see [Online play](../online.md#tables-for-three-or-four)) |
| Undo | No |
| Hint | No |
| Saved and resumed | Yes |
| Pack switch | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/belote-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/belote-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

Sharp deals out the cards it cannot see sixty ways, leaving out any suit a player has shown they do not have, and plays each deal to the end for every card it could play. It judges its bids the same way. Fair leads trumps when its side took, cashes its winners and gives its partner points. Gentle plays nearly half its cards at random. The Scribe does not look at your hand, nor at your partner's.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** first books of rules, by Eugène Soullier and Jean Durandard, Paris 1921, both calling it recent and one "little in vogue" **Source:** a librarian's answer at guichetdusavoir.org, Bibliothèque municipale de Lyon; Wikipedia, Belote
- **Claims:** among France's most popular card games since before the Second World War **Source:** pagat.com, Clobyosh / Bela
- **Claims:** kin to klaverjas, jass and klaberjass, the last played in Jewish communities; a Dutch book of 1821 **Source:** Wikipedia, Klaberjass and Jack–nine games; Citizendium, Jass–Belote family

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/national.js`](../../src/rules/national.js) |
| Table presenter | [`src/hall/table-national.js`](../../src/hall/table-national.js) |
| 3D model | [`src/hall/build-national.js`](../../src/hall/build-national.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
