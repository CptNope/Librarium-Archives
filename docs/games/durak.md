<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Durak

**Wing IV · Printed Boards and Parlour Tables** · traditional · Russia · the fool

[← The Game of Hope](hope.md) · [All games](README.md) · [Craps →](craps.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 2 to 6 players |
| Rules | Still played |
| How we know them | Still played |
| Family | [Cards](README.md#cards) |
| Exhibit id | `durak`: `[librarium_archives start="durak"]` |

## At a glance

```mermaid
mindmap
  root(("Durak"))
    f0["Pack"]
      v0["36 cards, six to ace"]
    f1["Hand"]
      v1["Six, drawn back up after each attack"]
    f2["Beat"]
      v2["A higher card of the suit, or a trump"]
    f3["Lose"]
      v3["Be the last left holding cards"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Pack | 36 cards, six to ace |
| Hand | Six, drawn back up after each attack |
| Beat | A higher card of the suit, or a trump |
| Lose | Be the last left holding cards |

## The placard

Durak, "the fool", is the most popular card game in Russia and in much of the former Soviet Union. It has no winner, only a loser: the durak, the last player left holding cards. Players attack one another with cards and defend by beating them, and a defender who cannot, or will not, must pick up everything on the table.

It is said to have appeared in the Russian Empire in the late 18th century and to have been spread by soldiers in the war of 1812. For a long time it was a game of peasants and workers; after the Revolution it became the most popular card game of the Soviet Union. The game at this table is podkidnoy durak, "throw-in" durak, in which the attackers may throw in more cards of the ranks already played.

Durak is almost never played for money. Losses are kept with matchsticks, and the fool of one game deals the next. In Poland the same game is dureń.

> The table, cloth and cards are made for the hall. Only the attacker and the player on the defender's other side may throw in, as is usual with five or six; and a game whose cards only go round, none beaten off, stops after thirty attacks, the player holding most cards the fool.

## A turn

```mermaid
flowchart TD
    S(["The attacker plays any card"]) --> D{"Can and will the defender beat it?"}
    D -->|"yes: a higher card of the suit, or a trump"| T{"Will an attacker throw in a card of a rank on the table?"}
    T -->|yes| D
    T -->|"no, or six cards played"| B["Beaten off: discard; the defender attacks next"] --> R
    D -->|no| P["The defender picks up, after any more thrown in"] --> Q["The player after the defender attacks next"] --> R
    R["Everyone draws back to six, attacker first"] --> O{"Only one player left holding cards?"}
    O -->|no| S
    O -->|yes| F(["That player is the durak, the fool"])
```

Seats: You, West, East.

## The rules as played here

1. Thirty-six cards, six to ace. Everyone is dealt six; the next card is turned up for trumps and the rest laid across it as the talon, the turned-up card to be drawn last. With six players every card is dealt, and the dealer's last card names trumps. There is no winner, only a loser: the durak, the fool, the last player left holding cards.
2. Whoever holds the lowest trump attacks first, against the player to their left, with any card. The defender beats it with a higher card of the same suit, or with any trump (a trump only with a higher trump), or picks up.
3. Once a card is beaten, the attacker, and with three or more the player on the defender's other side, may throw in another card of a rank already on the table, one at a time, each to be beaten in turn: at most six cards, and no more than the defender held at the start. When no one will or can throw in, the attack is beaten off: the cards are discarded, and the defender attacks next.
4. A defender who picks up takes every card on the table, after the attackers have thrown in any more they like (within the same limits), and loses the next turn to attack: the player after them attacks next.
5. After each attack everyone draws back up to six from the talon, the attacker first and the defender last. When the talon is gone, a player who runs out of cards is out, safe. The last one still holding cards is the durak.
6. If the talon is gone and thirty attacks go by with none beaten off and no one going out, the same cards are only going round: the game stops, and whoever holds the most cards is the durak.

**Source:** Podkidnoy durak as pagat.com and Wikipedia give it: the 36-card pack, six cards, the turned-up trump drawn last, the lowest trump to begin, beating and throwing in on ranks already played, six cards at most and no more than the defender holds, drawing attacker first and defender last, the last with cards the fool. Our table lets only the principal attacker and the defender's other neighbour throw in, as is usual with five or six, at every size of table; and the stop after thirty attacks going round is ours.

### Rule choices

- **Durak:** podkidnoy durak after pagat.com and Wikipedia: 36 cards, six each, the turned-up trump drawn last, the lowest trump attacking first, beating with a higher card of the suit or any trump, throwing in on ranks already played (six at most, and no more than the defender held), picking up after any last throw-ins, drawing attacker first and defender last, and the last with cards the fool. Two to six players under Options. Our choices: only the principal attacker and the defender's other neighbour throw in, at every size of table, one card at a time, each beaten before the next; and a game whose cards only go round, with the talon gone, stops after thirty attacks with none beaten off and no one going out, the player holding most cards being the fool.

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Players at one screen | 2 to 6, chosen under Options; each seat beyond yours goes to the Scribe or to a friend |
| Online with friends | Yes, at a table of 2 to 6, with 2 or more people on their own devices; the Scribe plays any seat no person takes (see [Online play](../online.md#choosing-how-many-sit-at-the-table)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/durak-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/durak-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Games with hidden cards and tiles:** Plays by rules of thumb from its own hand and the table. Every card has a worth (its rank, and nine more for a trump). It attacks with its cheapest card, throws in only cheap non-trumps while the talon lasts and anything once it is gone, beats with the cheapest card that will do, and picks up rather than spend a high trump early on a small attack. Sharp gives away every spare non-trump when a defender picks up; Gentle often plays a card at random

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** "the fool"; the most popular card game in Russia and much of the former Soviet Union; no winner, only a loser; said to have appeared in the late 18th century and been spread by soldiers in 1812; a game of peasants and workers that became the most popular Soviet card game; podkidnoy, "throw-in"; almost never played for money, losses kept with matchsticks, the fool dealing next; dureń in Poland **Source:** Wikipedia, Durak; pagat.com, Podkidnoy Durak

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/durak.js`](../../src/rules/durak.js) |
| Table presenter | [`src/hall/table-durak.js`](../../src/hall/table-durak.js) |
| 3D model | [`src/hall/build-durak.js`](../../src/hall/build-durak.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
