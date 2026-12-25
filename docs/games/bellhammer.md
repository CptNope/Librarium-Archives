<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Bell and Hammer

**Wing IV · Printed Boards and Parlour Tables** · early 1800s CE · Vienna, then all Europe · Glocke und Hammer

[← Skat](skat.md) · [All games](README.md) · [Crown and Anchor →](crown.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends online, 2 to 6 players |
| Rules | Rules survive in print |
| How we know them | Survive in print (Ravensburger, 1974) |
| Family | [Dice games](README.md#dice-games) |
| Exhibit id | `bellhammer`: `[librarium_archives start="bellhammer"]` |

## At a glance

```mermaid
mindmap
  root(("Bell and Hammer"))
    f0["Dice"]
      v0["Eight, each marked on one face"]
    f1["Cards"]
      v1["Bell, Hammer, Bell and Hammer, Schimmel, Inn"]
    f2["Players"]
      v2["Two to six"]
    f3["Win"]
      v3["Most counters when the pot is emptied exactly"]
    s["Rules"]
      sv["Rules survive in print"]
```

| | |
| --- | --- |
| Dice | Eight, each marked on one face |
| Cards | Bell, Hammer, Bell and Hammer, Schimmel, Inn |
| Players | Two to six |
| Win | Most counters when the pot is emptied exactly |

## The placard

Glocke und Hammer, bell and hammer, began in Vienna at the start of the 19th century; the art dealer Heinrich Friedrich Müller did much to spread it, though nothing shows he invented it. Within a few decades it was played across Europe as Klok en Hamer, Cloche et Marteau or le jeu du cheval blanc, and in England as Bell and Hammer, or Schimmel. J. Buckland published an English set in 1816.

Its eight dice are blank on five faces each: six carry 1 to 6 pips on the sixth, one a bell and one a hammer. Five picture cards, the Bell, the Hammer, the Bell and Hammer, the Schimmel (the white horse) and the Inn, are auctioned at the start, and then collect from the pot, or pay one another, on every throw.

In Jewish families it was a favourite at Hanukkah, beside the dreidel. It nearly disappeared after the Second World War; Ravensburger's edition of 1974 was the last, and it is played today from old sets and home-made ones.

> Ravensburger's rules of 1974, the last of its printings. Choose how many play in Options, two to six.

## A turn

```mermaid
flowchart TD
    S(["Two to six players, 36 counters each; everyone puts 4 into the pot"]) --> A["Auction a card: bid in turn or pass; the top bid buys it and goes into the pot"]
    A --> M{"All five cards sold?"}
    M -->|no| A
    M -->|yes| T["Throw all eight dice"]
    T --> P{"Any pips?"}
    P -->|no| H["The Schimmel is paid 1: by the thrower, or by the card whose symbol shows"] --> N
    P -->|yes| Q{"More than the pot?"}
    Q -->|no| K["The thrower, or the card whose symbol shows, takes the pips from the pot"] --> X{"The pot empty?"}
    Q -->|yes| I["The Inn opens, and is paid the difference"] --> N
    X -->|no| N["The next player throws"] --> T
    X -->|yes| E(["Most counters wins"])
```

## The rules as played here

1. Everyone starts with 36 counters and puts 4 into the pot. The five picture cards are auctioned one by one, in a random order: the Bell, the Hammer, the Bell and Hammer, the Schimmel (the white horse) and the Inn. Bid in turn or pass; the highest bid buys the card and goes into the pot. If nobody bids, the auctioneer takes the card for 1.
2. Then everyone in turn throws all eight dice. Each die is blank on five sides: six of them have 1 to 6 pips on the sixth, one a bell, one a hammer.
3. A throw with pips takes that many counters from the pot: for the thrower, or, if a bell or hammer shows, for the owner of that card (the Bell and Hammer when both show).
4. A throw with no pips pays one counter to the Schimmel: from the thrower, or from the owner of the card whose symbol shows.
5. The first throw worth more than the pot opens the Inn. From then on, whoever would take a throw worth more than the pot pays the difference to the Inn instead. Nobody ever pays themselves.
6. The game ends when a throw takes exactly what is left in the pot. Whoever has most counters wins.

**Source:** Glocke und Hammer as Ravensburger's rules of 1974 give it, after Erwin Glonnegger's Das große Spiele-Buch and the German Wikipedia. The hall gives a card nobody bids for to the auctioneer for one counter, and calls the game after 400 throws if the pot is never emptied exactly.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | No |
| Players at one screen | 2 to 6, chosen under Options; each seat beyond yours goes to the Scribe or to a friend |
| Online with friends | Yes, at a table of 2 to 6, on their own devices; the Scribe plays any seat no person takes (see [Online play](../online.md#choosing-how-many-sit-at-the-table)) |
| Undo | No |
| Hint | No |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/bellhammer-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/bellhammer-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Games with hidden cards and tiles:** Values each card by throwing the eight dice many times for the counters it would bring, and bids up to a share of that worth (Fair four fifths, Sharp nearly all of it, Gentle a share drawn at random, now and then more than the card is worth), raising by about half the room left

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** Glocke und Hammer, from Vienna at the start of the 19th century; Heinrich Friedrich Müller (1779–1848) spread it, with no evidence he invented it; its names in Dutch, French, Spanish and English; J. Buckland's English set of 1816 (V&A); eight dice blank on five faces; the five cards; a Hanukkah game in Jewish families beside the dreidel; nearly gone after 1945; Ravensburger's edition of 1974 the last **Source:** Wikipedia (English and German, citing Glonnegger 1999, Reisinger 2005, Schädler 2012, Ravensburger 1974); V&A, The Game of Schimmell or Bell and Hammer; a collector's page (averweij, CERN)

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/bellhammer.js`](../../src/rules/bellhammer.js) |
| Table presenter | [`src/hall/table-bellhammer.js`](../../src/hall/table-bellhammer.js) |
| 3D model | [`src/hall/build-bellhammer.js`](../../src/hall/build-bellhammer.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
