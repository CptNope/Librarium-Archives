<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Briscola

**Wing IV · Printed Boards and Parlour Tables** · 18th century CE · Italy · three cards and a trump

[← Scopa](scopa.md) · [All games](README.md) · [Tablut →](tablut.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Cards](README.md#cards) |
| Exhibit id | `briscola`: `[librarium_archives start="briscola"]` |
| Game | **One deal** · Best of three |
| Suits drawn | Italian (Latin) suits by default; the Pack switch redraws it in French, German, Swiss or Italian suits |

## At a glance

```mermaid
mindmap
  root(("Briscola"))
    f0["Players"]
      v0["Two here; three, four or more"]
    f1["Pack"]
      v1["Forty Italian cards"]
    f2["Points"]
      v2["120 in the pack"]
    f3["Win"]
      v3["More than 60"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two here; three, four or more |
| Pack | Forty Italian cards |
| Points | 120 in the pack |
| Win | More than 60 |

## The placard

With scopa, briscola is the card game of Italy, played in bars and on beaches with whichever regional pack is to hand. It asks for three cards, a turned-up trump, and a good memory, because nobody has to follow suit and there is almost nothing to stop you playing exactly what you like.

It is close kin to brusquembille, a French game whose rules were printed in Paris in 1718, and probably comes from it. Brusquembille's rules are the oldest we have for the family of games in which an ace counts eleven and the next card ten. Bézique, further along this wing, and skat belong to it too.

Aces and threes are what you are after, and the skill is in not letting one go. Low cards worth nothing are treasures: they are what you lead while you wait.

## A turn

```mermaid
flowchart TD
    S(["Three cards each, and a trump turned up"]) --> L["Lead any card"] --> A["Answer with any card"]
    A --> T["The higher trump takes both, or the higher card of the suit led"]
    T --> D{"Any stock left?"}
    D -->|yes| W["The winner draws, then the loser"] --> L
    D -->|no| H{"Any cards in hand?"}
    H -->|"yes: the winner leads"| L
    H -->|no| X(["More than 60 points wins"])
```

## The rules as played here

1. A forty-card Italian pack: swords, cups, coins and batons. In each suit the ace is highest, then the three, king, knight, knave, seven, six, five, four and two.
2. You each have three cards. The next is turned up and laid under the stock: its suit is the briscola, the trump.
3. One player leads a card and the other plays any card at all: you never have to follow suit. The higher card of the suit led takes the trick, unless a trump is played, and then the higher trump does.
4. The winner of the trick draws a card, then the loser, and the winner leads. The turned-up trump is the last card drawn, and then the hands are played out.
5. What counts is the points in the cards you take: 11 for an ace, 10 for a three, 4 for a king, 3 for a knight and 2 for a knave, 120 in all. More than 60 wins; 60 each is a draw.

**Source:** Two-handed briscola as pagat.com gives it. The points taken so far are shown, which at a real table you would have to remember.

### Rule choices

- **Briscola:** for two, after pagat.com. The points taken are shown, which at a table you would have to remember. Four-handed play in partnerships, with its signals, is left out.

### Game

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| One deal | the default |
| Best of three |  |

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
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/briscola-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/briscola-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe does not look at your hand. Sharp deals the unseen cards many ways and plays each deal out before it chooses a card. When the stock is gone it knows what you hold, as you could if you had counted, and plays the last three tricks perfectly. Fair takes tricks worth having and gives away as little as it can.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** closely related to Brusquembille, described in Paris in 1718, the first of the ace-ten games; the rules **Source:** Wikipedia, Briscola and Brusquembille; pagat.com, Briscola

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/parlour.js`](../../src/rules/parlour.js) |
| Table presenter | [`src/hall/table-parlour.js`](../../src/hall/table-parlour.js) |
| 3D model | [`src/hall/build-parlour.js`](../../src/hall/build-parlour.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
