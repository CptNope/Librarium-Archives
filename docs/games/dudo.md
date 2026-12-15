<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Liar's Dice

**Wing VI · Games of the World** · traditional · South America · the Andes

[← Puluc](puluc.md) · [All games](README.md) · [Generala →](generala.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 3 to 6 players |
| Rules | Still played |
| How we know them | Still played |
| Family | [Dice games](README.md#dice-games) |
| Exhibit id | `dudo`: `[librarium_archives start="dudo"]` |

## At a glance

```mermaid
mindmap
  root(("Liar's Dice (Dudo)"))
    f0["Dice"]
      v0["Five each, under a cup"]
    f1["Wild"]
      v1["Ones (aces) count as any face"]
    f2["Call"]
      v2["#quot;Dudo!#quot;: I doubt it"]
    f3["Win"]
      v3["Be the last with dice"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Dice | Five each, under a cup |
| Wild | Ones (aces) count as any face |
| Call | "Dudo!": I doubt it |
| Win | Be the last with dice |

## The placard

Dudo, Spanish for "I doubt it", is a bluffing game with dice, played in South America and well beyond. Every player shakes five dice in a leather cup, turns it down on the table and peeks underneath. Then each in turn bids on how many dice of one face lie under all the cups together, theirs and everyone else's, raising the last bid each time, until someone doubts it. Every cup is lifted, the dice are counted, and whoever was wrong loses a die.

The game is often said to be Inca, and there is a story that Atahualpa, the last Inca emperor, taught it to Francisco Pizarro while he was his prisoner. No early record bears this out: the story is first found in the 1970s, and the earliest mentions of the game found so far are from the late 19th century. Games of bidding on hidden dice are played under many names, and the game is known in English as Liar's Dice.

From the 1980s it was sold in Britain as Perudo, a name drawn from its supposed home in Peru, and it became a fashionable party game. In America Milton Bradley published a version in 1987, and in Germany Richard Borg's Bluff won the Spiel des Jahres, the game of the year prize, in 1993.

> The cups and dice are made for the hall. The table plays Dudo as it is commonly played today, with ones wild (which can be turned off under Options) and the calza as an option; the special round some play when a player is down to one die (palifico) is left out.

## A turn

```mermaid
flowchart TD
    S(["Everyone shakes their dice under a cup and looks at their own"]) --> F["The first player bids: how many of one face under all the cups"]
    F --> N["The next player"]
    N --> Q{"Raise, or doubt?"}
    Q -->|"raise: more of a face, or as many of a higher one"| N
    Q -->|"Dudo!"| L["Every cup is lifted; count the face, ones wild"]
    Q -->|"calza, if played"| X["Every cup is lifted: exactly right wins a die back, else lose one"] --> O
    L --> C{"As many as the bid?"}
    C -->|yes| D["The doubter loses a die"] --> O
    C -->|no| B["The bidder loses a die"] --> O
    O{"Only one player with dice?"} -->|no| R["The loser starts the next round"] --> S
    O -->|yes| W(["The last with dice wins"])
```

Seats: You, West, North, East.

## The rules as played here

1. Everyone has five dice and a cup. All shake at once and look under their own cup only.
2. Each turn, raise the bid or doubt it. A bid says how many dice of one face there are under all the cups together, yours included: "four fives". Ones are wild (as aces): they count as whatever face is bid. Start with any bid but ones.
3. A raise names more dice of any face ("five threes" after "four fives"), or as many of a higher face ("four sixes"). To bid ones, you may halve the number, rounding up: "two ones" after "four fives". Back from ones, bid more than twice as many: "five threes" after "two ones". The table offers each face at the lowest raise and one more.
4. Or call "Dudo!" ("I doubt it"): every cup is lifted and the dice counted. If there are fewer than the bid, the bidder loses a die; if there are as many or more, the one who doubted loses a die. Lost dice are out of the game.
5. With Calza on (under Options; also called calzo), instead of doubting you may call the bid exact: if it is, you win back a die you lost; if not, you lose a die.
6. Whoever lost a die starts the next round, with everyone throwing again (if they are out, the next player still in starts). Run out of dice and you are out; the last player with dice wins. With Ones are wild off, ones are an ordinary face, the lowest.

**Source:** Dudo as it is commonly played in South America and set down in rule books since: five dice each, ones wild, the halving and doubling rules for bidding ones, and the calza (calzo) as a common option, without the limits some tables put on it. The table offers each face at the lowest raise and one more (a bid can be pushed higher in play); the special round some play at one die (palifico) is left out.

### Rule choices

- **Liar's Dice:** Dudo as commonly played: five dice and a cup each; bids on how many of one face lie under all the cups together, ones wild and no opening on ones (both can be turned off: Ones are wild under Options). A raise is more of any face, or as many of a higher face; to ones, half as many rounded up; back from ones, more than twice as many. The table offers each face at the lowest raise and one above it. Dudo lifts every cup: a short bid costs the bidder a die, one that stands costs the doubter. The calza (calling the bid exact, to win a die back or lose one) is under Options, off by default. The loser starts the next round; the last with dice wins. Palifico, the special round at one die, is left out. Against the Scribe, losing your last die ends the game.

### Rules you can turn on or off

Each is a button under Options. Changing one restarts the game.

| Rule | Default |
| --- | --- |
| Ones are wild | on |
| Calza (call it exact) | off |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Players at one screen | 3 to 6, chosen under Options; each seat beyond yours goes to the Scribe or to a friend |
| Online with friends | Yes, at a table of 3 to 6, with 2 or more people on their own devices; the Scribe plays any seat no person takes (see [Online play](../online.md#choosing-how-many-sit-at-the-table)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/dudo-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/dudo-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Games with hidden cards and tiles:** Knows only its own dice and the bids. It counts the dice it cannot see as unknown, each showing the face bid (with ones, if they are wild) one time in three, or one in six for ones, and doubts a bid that is less likely than about even (Fair a little sooner than Sharp; Gentle at a guess). Otherwise it makes the raise most likely to be true, now and then a bluff. Sharp also reads the bids: it credits each other player with a die of every face they have bid. With the calza on, it calls a bid exact when that is likely enough

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** *dudo*, "I doubt"; five dice and a cup each, ones wild, the halving and doubling rules for bidding ones, the calza (calzo), the loser starting the next round; the Inca origin and the story of Atahualpa teaching Pizarro have no early evidence, the story first found in the 1970s and the game's earliest mentions in the late 19th century; sold in Britain from the 1980s as Perudo; Milton Bradley's version of 1987; Richard Borg's Bluff, Spiel des Jahres 1993 **Source:** Wikipedia, Liar's dice and Dudo; Folklore in History, Liar's Dice (2014); Soho House, Perudo

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/dudo.js`](../../src/rules/dudo.js) |
| Table presenter | [`src/hall/table-dudo.js`](../../src/hall/table-dudo.js) |
| 3D model | [`src/hall/build-dudo.js`](../../src/hall/build-dudo.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
