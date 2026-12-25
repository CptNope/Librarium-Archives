<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# The Game of Hope

**Wing IV · Printed Boards and Parlour Tables** · c. 1799 CE · Nuremberg · Das Spiel der Hofnung

[← Roulette](roulette.md) · [All games](README.md) · [Durak →](durak.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 2, 3 or 4 players |
| Rules | Rules survive in print |
| How we know them | Survive in print |
| Family | [Roll and move on a printed track](README.md#roll-and-move-on-a-printed-track) |
| Exhibit id | `hope`: `[librarium_archives start="hope"]` |

## At a glance

```mermaid
mindmap
  root(("The Game of Hope"))
    f0["Players"]
      v0["Two or more"]
    f1["Pieces"]
      v1["36 cards, two dice, a box of marks"]
    f2["Win"]
      v2["Land exactly on 35, the Anchor"]
    f3["Later life"]
      v3["The Lenormand fortune-telling cards"]
    s["Rules"]
      sv["Rules survive in print"]
```

| | |
| --- | --- |
| Players | Two or more |
| Pieces | 36 cards, two dice, a box of marks |
| Win | Land exactly on 35, the Anchor |
| Later life | The Lenormand fortune-telling cards |

## The placard

Thirty-six picture cards, laid on the table six by six, make the board. Two dice carry you over them: a ship sails you off to the Canary Islands, a fox leads you into the wood, a coffin holds you until a friend falls in after you. Whoever lands on the anchor, the old sign of hope, takes the box.

It was the work of Johann Kaspar Hechtel, who owned a brass factory in Nuremberg and invented parlour games. His publisher, G. P. J. Bieling, advertised it in 1799. Hechtel died that December, at twenty-eight, in an epidemic of smallpox. The cards were made to be useful: each has a German and a French playing card at its head, so the pack would do for ordinary games, and the leaflet ends with a way to tell a joking fortune.

The joke lasted longest. In the 1840s the same thirty-six pictures, in the same order, were sold as the cards of Mademoiselle Lenormand, the most famous fortune-teller in Paris, and they are still used under her name. The link was noticed in 1972, from a copy in the British Museum.

> The thirty-six pictures were drawn for the hall; no old card is copied.

## A turn

```mermaid
flowchart TD
    S(["Your turn: throw two dice"]) --> H{"Held by the Coffin, the Alps or the Cross?"}
    H -->|"yes, and no double"| N["The next player"] --> S
    H -->|"no, or a double"| M["Move that many cards; past 36, go back instead"]
    M --> K{"Which card?"}
    K -->|"the Anchor, 35"| W(["You win the box"])
    K -->|"the Rod or the Heart"| C["Choose"] --> N
    K -->|"one that carries you off"| T["Go where it says"] --> N
    K -->|"one that pays or costs"| P["Settle with the box"] --> N
    K -->|"one that holds you"| L["Stay until someone comes, or a double"] --> N
    K -->|"any other"| N
```

## The rules as played here

1. Everyone puts eight marks in the box. Throw two dice and move your piece that many cards along the six rows. The first to land exactly on the Anchor of Hope (35) wins, and takes the box.
2. Some cards carry you off. The Ship (3) sails to 12; the Thundercloud (6) sends you back to 2; the Fox (14) leads you into the Wood on 5; the Path (22) and the Book (26) go back to the Garden on 20; the Youth (28) leads to the Sun on 31, and the Girl (29) to the Moon on 32.
3. Some cost marks, paid into the box: the House (4), the Tower (19), the Letter (27) and the Fish (34) two each, the Snake (7) three. Some pay you from it: the Star (16) six, the Ring (25) three, the Key (33) two.
4. In the Coffin (8), in the Alps (21) and at the Cross (36) you are held until another player lands there too, or until you throw a double, which you then move.
5. At the Rod (11) choose: pay two marks, or go on to the Child on 13. At the Heart (24) you must offer it to the Youth on 28 or the Girl on 29, and wait there; this time they do not lead you on.
6. If a throw would take you past the Cross, go back instead by what is left over: from 32, a throw of 8 takes you to 28.
7. Two, three or four can play: choose how many in Options, and whether the Scribe or a friend takes each seat.

**Source:** The leaflet sold with the cards, in the English translation by Steph Myriel Es-Tragon of the copy in the British Museum. It sends a woman from the Heart to the Youth and a man to the Girl; here you choose. It asks six to eight marks of each player, and any number may play. Its forfeits and songs, to be performed at some of the cards, are left to you.

### Rule choices

- **The Game of Hope:** the leaflet's rules, from the English translation of the British Museum's copy. It sends a woman from the Heart to the Youth and a man to the Girl; here the player chooses. A stake of eight marks and a purse of twenty more are the hall's, within the leaflet's six to eight. The leaflet does not say what a player on a double does next; here they are freed and move it. Forfeits and songs are left out. Hechtel's date puts it in Wing IV.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Players at one screen | 2, 3 or 4, chosen under Options; each seat beyond yours goes to the Scribe or to a friend |
| Online with friends | Yes, at a table of 2, 3 or 4, on their own devices; the Scribe plays any seat no person takes (see [Online play](../online.md#choosing-how-many-sit-at-the-table)) |
| Undo | No |
| Hint | No |
| Saved and resumed | No |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/hope-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/hope-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

Only the Rod and the Heart ask for a decision. The Scribe has worked out how many turns are still to come, on average, from every card, and picks the shorter road; Gentle tosses a coin. The cards decide the rest.

## Sources

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/hope.js`](../../src/rules/hope.js) |
| Table presenter | [`src/hall/table-hope.js`](../../src/hall/table-hope.js) |
| 3D model | [`src/hall/build-hope.js`](../../src/hall/build-hope.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
