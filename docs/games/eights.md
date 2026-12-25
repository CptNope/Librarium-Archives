<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Crazy Eights

**Wing V · The Modern Board Game** · 1930s CE · United States · match and shed

[← Salvo](salvo.md) · [All games](README.md) · [Spades →](spades.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 2 to 6 players |
| Rules | Still played |
| How we know them | Still played |
| Family | [Cards](README.md#cards) |
| Exhibit id | `eights`: `[librarium_archives start="eights"]` |
| Cards | **Plain** · Action cards |
| Suits drawn | French by default; the Pack switch redraws it in French, German, Swiss or Italian suits |

## At a glance

```mermaid
mindmap
  root(("Crazy Eights"))
    f0["Players"]
      v0["Two to six here"]
    f1["Pack"]
      v1["Fifty-two cards"]
    f2["Goal"]
      v2["Be first out of cards"]
    f3["Wild"]
      v3["Every eight"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two to six here |
| Pack | Fifty-two cards |
| Goal | Be first out of cards |
| Wild | Every eight |

## The placard

Match the suit or match the number, and when you can do neither, hope for an eight. The game turns up in American card books in the 1930s as plain Eights. The "crazy" came in the 1940s, and is usually explained by Section 8, the rule under which the US Army discharged men it judged mentally unfit.

Few games have so many forms. It is Mau-Mau in Germany, Tschausepp in Switzerland, Pesten in the Netherlands and Switch in Britain, and nearly every family adds its own cards that skip a player or make the next one draw two. The commonest of those are here under Options.

Since the 1970s the same idea has also been sold in packs made specially for it.

## A turn

```mermaid
flowchart TD
    S(["Your turn"]) --> C{"A card that matches by suit or rank, or an eight?"}
    C -->|"play it"| E{"Was it an eight?"}
    C -->|"no, or not now"| D["Draw a card"] --> F{"Does it fit?"}
    F -->|"yes: play it, or keep it"| E
    F -->|no| N["The next player's turn"]
    E -->|yes| M["Name a suit"] --> O
    E -->|no| O{"Out of cards?"}
    O -->|no| N
    O -->|yes| T["The others score what they hold"] --> G{"Has anyone 100?"}
    G -->|no| R["Deal again"] --> S
    G -->|yes| X(["The lowest score wins"])
```

Seats: You, West, East.

## The rules as played here

1. Everyone is dealt five cards, or seven when two play. The next card is turned up to start the pile, and the rest are the stock.
2. On your turn, play a card that matches the top of the pile, by suit or by rank. An eight can be played on anything, and you then name the suit that the next player must follow.
3. If you cannot play, or would rather not, draw a card. If it fits you may play it at once; if not, your turn is over.
4. The first to play their last card ends the hand and scores nothing. Everyone else scores what they are left with: 50 for an eight, 10 for a ten or a court card, the number for the rest, and 1 for an ace.
5. When someone reaches 100 the game is over, and the lowest score wins.
6. With action cards (under Options), a queen makes the next player miss a turn, an ace turns the play the other way round, and a two makes the next player take two cards, unless they answer with another two, which makes it four, and so on.

**Source:** Crazy Eights by the basic rules and the common special cards at pagat.com, which lists dozens of local versions. An eight turned up to start is put back and another card turned. Calling "last card" is left out, and playing to 100 is the hall's.

### Rule choices

- **Crazy Eights:** the basic game and the common special cards as pagat.com gives them, out of dozens of local versions: queens skip, aces turn the play round, twos make the next player take two. You may draw even when you could play. Calling "last card" is left out, and playing to 100 is the hall's.

### Cards

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Plain | the default |
| Action cards |  |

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
| Pack switch | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/eights-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/eights-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

Sharp deals out the cards it cannot see a hundred times over and plays each deal to the end of the hand for every move it could make. It leaves the plain, sensible card only for one that does clearly better. With two at the table that wins it about 56 games in 100 against Fair; with more, luck decides nearly everything. Fair keeps its eights back and gets rid of dear cards first. Gentle plays any card that fits.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** Eights in the 1930s; "crazy" from the 1940s and the US Army's Section 8; its relatives' names **Source:** Wikipedia, Crazy Eights; pagat.com, Crazy Eights

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/parlour.js`](../../src/rules/parlour.js) |
| Table presenter | [`src/hall/table-parlour.js`](../../src/hall/table-parlour.js) |
| 3D model | [`src/hall/build-parlour.js`](../../src/hall/build-parlour.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
