<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Baccarat

**Wing IV · Printed Boards and Parlour Tables** · 1847 CE · France · chemin de fer

[← Bézique](bezique.md) · [All games](README.md) · [Hare and Hounds →](hares.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Cards](README.md#cards) |
| Exhibit id | `baccarat`: `[librarium_archives start="baccarat"]` |

## At a glance

```mermaid
mindmap
  root(("Baccarat"))
    f0["Players"]
      v0["Two, or a table round one bank"]
    f1["Cards"]
      v1["One pack here; six in a casino"]
    f2["Best hand"]
      v2["Nine, on two cards"]
    f3["The edge"]
      v3["A little with the bank"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two, or a table round one bank |
| Cards | One pack here; six in a casino |
| Best hand | Nine, on two cards |
| The edge | A little with the bank |

## The placard

Two hands, two or three cards each, and the nearer to nine wins. Many books send baccarat back to 15th-century Italy, but no one has found a mention of it before 1847, when Charles Van-Tenac described it in Paris as a game for French drawing rooms.

By 1880 there was a quicker kind in which the bank passes round the table, called chemin de fer, the railway. It is the one played here, because it leaves the players something to decide: whoever plays against the bank may choose on a hand of five, and the banker may always choose, having seen what the other did.

The casinos later took the choices away. Punto banco, played in Havana in the 1950s and at the Sands in Las Vegas from 1959, deals both hands by fixed rules and leaves the players only the bet. It is the baccarat most people know today.

## A turn

```mermaid
flowchart TD
    S(["The banker stakes; the other player puts up as much"]) --> D["Two cards each, face down"]
    D --> N{"Is either hand 8 or 9?"}
    N -->|yes| C
    N -->|no| P["The player against the bank takes a card on 0 to 4, stands on 6 or 7, and chooses on 5"]
    P --> B["The banker takes a card or stands"] --> C["Lay the hands down: nearer to nine takes the stakes"]
    C --> Q["If the banker lost, the bank passes"] --> E{"Sixteen deals, or an empty purse?"}
    E -->|no| S
    E -->|yes| X(["The fuller purse wins"])
```

## The rules as played here

1. This is chemin de fer, the game for two. You each have twenty counters, and you hold the bank first. The banker stakes 1, 2 or 5, and the other player puts up as much.
2. You get two cards each. Aces count one, tens and court cards nothing, the rest their number, and only the last figure of the total matters: a seven and an eight make fifteen, which is 5. Nine is the best hand.
3. If either hand is 8 or 9 it is a natural, and both are laid down at once.
4. Otherwise the player against the bank goes first. On 0 to 4 you must take a third card and on 6 or 7 you must stand; on 5 you may do either. The third card is dealt face up.
5. Then the banker, who has seen what the other did, takes a third card or stands as they like. The higher hand takes the stakes; equal hands take nothing.
6. The bank passes when the banker loses. The deals run on through the pack until it is low, and then it is shuffled. After sixteen deals, or when a purse is empty, the fuller purse wins.

**Source:** Baccarat chemin de fer as a game for two, by the rules Ethier and Lee set out (The evolution of the game of baccarat, 2013). It is played here with one pack, shuffled when it runs low, where a casino uses six. Stakes of 1, 2 or 5, and sixteen deals, are the hall's. In punto banco, the casino game of today, nobody chooses anything after the bet.

### Rule choices

- **Baccarat:** chemin de fer as a game for two, with one pack, shuffled when fewer than twelve cards are left, where a casino uses six. Stakes of 1, 2 or 5 and sixteen deals are the hall's. Punto banco, in which nobody chooses anything after the bet, is described on the placard but not played.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/baccarat-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/baccarat-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe looks only at its own hand, at what lies face up and at the cards already played from the pack. With the bank at Sharp it weighs every hand you could still hold after what you did, and takes a card when that wins more; against the bank, on 5, it takes a card nine times in eleven, the best mixture in theory. Fair with the bank takes a card on 5 or less, and Gentle makes mistakes.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** first mentioned by Van-Tenac, 1847; no evidence for 15th-century Italy; the name chemin de fer by 1880; punto banco in Havana, and at the Sands from November 1959; the player's 9 in 11 on five **Source:** Ethier and Lee, The evolution of the game of baccarat

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/stakes.js`](../../src/rules/stakes.js) |
| Table presenter | [`src/hall/table-stakes.js`](../../src/hall/table-stakes.js) |
| 3D model | [`src/hall/build-stakes.js`](../../src/hall/build-stakes.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
