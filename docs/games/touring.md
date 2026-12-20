<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Touring

**Wing V · The Modern Board Game** · 1906 CE · United States

[← The Landlord's Game](landlord.md) · [All games](README.md) · [L'Attaque →](lattaque.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends online, 2, 3, 4 or 6 players |
| Rules | Rules survive in the patent |
| How we know them | Survive in the patent |
| Family | [Cards](README.md#cards) |
| Exhibit id | `touring`: `[librarium_archives start="touring"]` |

## At a glance

```mermaid
mindmap
  root(("Touring"))
    f0["Patent"]
      v0["U.S. 836,537, 1906"]
    f1["Inventor"]
      v1["William Janson Roche"]
    f2["Pack"]
      v2["100 cards"]
    f3["Descendant"]
      v3["Mille Bornes (1954)"]
    s["Rules"]
      sv["Rules survive in the patent"]
```

| | |
| --- | --- |
| Patent | U.S. 836,537, 1906 |
| Inventor | William Janson Roche |
| Pack | 100 cards |
| Descendant | Mille Bornes (1954) |

## The placard

In August 1906 William Janson Roche of New Bethlehem, Pennsylvania, filed a patent for a card game that raced motor cars, and it was granted that November as U.S. Patent 836,537. The Wallie Dorr Company published it as Touring, a hundred cards in a small red box, when a motor car was still a novelty on American roads.

You need a Go before you can drive, mileage cards of 1, 3, 5 and 10 miles to cover the distance, and luck: the other player can hand you a Collision, a Puncture or Out of Gasoline, and every hour of delay costs the miles you could have run in it. Within city limits the speed limit is 5 miles an hour; in the country, 10. The trip must be finished exactly.

Parker Brothers bought the game in 1925 and kept it in print for half a century, raising the mileage as cars grew faster: by 1937 the cards ran to 30 miles, by 1965 to 75, with freeways and populated areas for country roads and city limits. In 1954 Edmond Dujardin, at Arcachon in south-west France, brought out 1000 Bornes, "a thousand milestones", so close to Touring that it is widely believed to come from it. Parker Brothers took it to America in 1962 as Mille Bornes, and Touring was dropped in the 1970s.

> The cards are painted for the hall, not copied from the old packs. The trip is the patent's 50 miles. The hand of five and the draw of one card a turn come from Parker Brothers' later rules, a delay costs your latest mileage cards, and if the pack runs out a fourth time the car further along wins.

## A turn

```mermaid
flowchart TD
    D(["Five cards each; the trip starts within city limits"]) --> R["Draw a card"]
    R --> Q{"A card you can play?"}
    Q -->|"Go, or the remedy for your delay"| B["On your Go pile"]
    Q -->|"mileage, once moving"| M["On your trip: never past 50, no 10 in the city"]
    Q -->|"a delay, on a moving car"| H["The other car stops and loses an hour's run an hour"]
    Q -->|"City Limits or Country"| C["The road changes for both cars"]
    Q -->|"no, or rather not"| X["Throw a card away"]
    B --> N["The other player's turn"]
    H --> N
    C --> N
    X --> N
    M --> F{"Exactly 50?"}
    F -->|no| N
    F -->|yes| W(["You win"])
    N --> R
```

Seats: You, West, North, East.

## The rules as played here

1. A race by motor car over 50 miles, finishing exactly. Two, three, four or six play: three each drive their own car, four play two pairs and six three pairs, partners sitting across the table and driving one car together. Five cards each; each turn, draw a card, then play one or throw one away. The pack: mileage cards of 1, 3, 5 and 10 miles, Go, the delays Collision, Out of Gasoline and Puncture, their remedies Hauled In and Gasoline, and City Limits and Country.
2. No mileage may be played until you have played a Go. Mileage is added to your trip; no card may take you past the distance, so the last miles must come exactly.
3. The trip starts within city limits, where the speed limit is 5 miles an hour and 10-mile cards may not be played. Either player may play Country, which opens the road to 10 miles an hour for both, or City Limits to bring the limit back to 5.
4. Play a delay on another car while it is moving (with three cars or more, you choose which). It costs them an hour's run for every hour it shows (Collision 1 hour, Out of Gasoline 1, Puncture 2): 5 miles an hour in the city, 10 in the country. Their last mileage cards are taken back until at least that many miles are gone.
5. A delayed car stops. To move again, play the remedy and then a Go: Hauled In after a Collision, Gasoline after Out of Gasoline. A Puncture needs only a Go.
6. When the pack runs out, a new one is shuffled from the cards thrown away and from the cards under the top of each player's Go pile and of the road pile; delays already played stay out. The first to finish the trip exactly wins. If the pack runs out a fourth time, the trip ends there, and the car further along wins.

**Source:** The cards and their numbers, the 50-mile trip finished exactly (the patent allows 100 too), Go, the delays, their remedies and the speed limits, after William Janson Roche's patent of 1906 (US 836,537) and Wikipedia's account of the 1906 pack. The patent does not say how the cards are dealt or drawn: the hand of five, one draw and one card a turn, the delay played only on a moving car and the new pack from the discards and the cards under the top of the Go and road piles are taken from Parker Brothers' later rules. The patent deducts the miles of a delay from the score; here the delayed player's last mileage cards are taken back until that many miles are gone, as a delay is often described ("an hour's worth of mileage cards" an hour). A card that would overrun the distance may not be played; the patent says it forfeits the score. That a delay once played stays out of the new pack, and that the trip ends when the pack runs out a fourth time, are the hall's rules, so that every game finishes.

### Rule choices

- **Touring** follows William Janson Roche's patent (U.S. 836,537, 1906) and the 1906 pack: 20 cards of 1 mile, 10 of 3, 10 of 5 and 12 of 10; 15 Go; 3 Collision, 3 Out of Gasoline and 2 Puncture; 8 Hauled In, 8 Gasoline; 4 City Limits and 5 Country. The trip is 50 miles, finished exactly, and starts within city limits (5 miles an hour, no 10-mile cards); Country opens the road to 10 an hour for both cars. A delay costs an hour's run for each hour on it, at the limit in force, taken back from the victim's latest mileage cards, and the remedy and then a Go start the car again. The patent does not say how the cards are dealt, so the hand of five and the draw of one card a turn come from Parker Brothers' later rules, as does the new pack shuffled from the discards and from under the Go and road piles. Delays once played stay out of the new pack, and the trip ends if the pack runs out a fourth time, the car further along winning: both the hall's rules, so that every game finishes. The 100-mile trip the patent also allows is left out: two cars on the 1906 pack use up the small cards before both can finish exactly. The cards are painted for the hall, not copied from the old packs.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | No |
| Players at one screen | 2, 3, 4 or 6, chosen under Options; each seat beyond yours goes to the Scribe or to a friend |
| Online with friends | Yes, at a table of 2, 3, 4 or 6, with 2 or more people on their own devices; the Scribe plays any seat no person takes (see [Online play](../online.md#choosing-how-many-sit-at-the-table)) |
| Undo | No |
| Hint | No |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/touring-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/touring-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Method:** Hidden information: plays only from what it can see; L'Attaque, from the fights it has seen; Salvo, from the shots it has fired; Liar's Dice, from its own dice and the bids; Durak, from its own hand and the table; Kriegspiel, blind: from its own pieces and the umpire's words. See [the Scribe](../scribe.md).

**Games with hidden cards and tiles:** Gets moving again first (Go, or the remedy that lets it play one); finishes when a card makes 50 exactly; plays a delay when it hurts (you near the finish, or with miles to lose at the limit in force), a Puncture first; plays Country when it holds 10s and City Limits when you are ahead; drives the longest card that still leaves a finish its hand can make exactly. Gentle plays half its turns carelessly

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 613–386, 1 drawn | as Fair | 1,000 games, seats swapped; the draw decides much |

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** William Janson Roche of New Bethlehem, Pennsylvania, filed August 14, 1906; U.S. Patent 836,537 granted November 20, 1906; published by the Wallie Dorr Company in a small red box of 100 cards; mileage of 1, 3, 5 and 10; Collision 1 hour, Out of Gasoline 1, Puncture 2; Hauled In and Gasoline, then Go; City Limits 5 miles an hour, Country 10; finished exactly; Parker Brothers from 1925; mileage to 30 by 1937 and to 75 by 1965, with Freeway and Populated Area; 1000 Bornes by Edmond Dujardin, 1954, at Arcachon; Parker Brothers' licence for America in 1962; Touring dropped in the 1970s **Source:** Google Patents (US 836,537); Wikipedia, Touring and Mille Bornes; University of Waterloo, Elliott Avedon Museum

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/touring.js`](../../src/rules/touring.js) |
| Table presenter | [`src/hall/table-touring.js`](../../src/hall/table-touring.js) |
| 3D model | [`src/hall/build-touring.js`](../../src/hall/build-touring.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
