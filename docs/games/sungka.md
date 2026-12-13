<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Sungka

**Wing VI · Games of the World** · traditional · The Philippines and the Malay world

[← Adugo](adugo.md) · [All games](README.md) · [Kōnane →](konane.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Mancala](README.md#mancala) |
| Exhibit id | `sungka`: `[librarium_archives start="sungka"]` |
| Game | **One round** · Rounds, with burnt holes |

## At a glance

```mermaid
mindmap
  root(("Sungka"))
    f0["Holes"]
      v0["Seven a side, seven shells in each"]
    f1["Shells"]
      v1["98"]
    f2["Again"]
      v2["A last shell in your own store"]
    f3["Win"]
      v3["The most in store"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Holes | Seven a side, seven shells in each |
| Shells | 98 |
| Again | A last shell in your own store |
| Win | The most in store |

## The placard

Sungka is the mancala of the Philippines, played on a wooden board, often carved like a boat, with seven holes a side and a big store at each end, the head (ulo). Cowrie shells, pebbles or tamarind seeds are sown. Its cousins are congkak in Malaysia, congklak and dakon in Indonesia, chonka in Sri Lanka and chongka in the Marianas.

Sowing goes clockwise and passes through one's own store, and the play runs on: a last shell in a hole that already holds shells is picked up and sown on, so a single move can circle the board several times. Ending in one's own store earns another move; ending in an empty hole of one's own takes the shells opposite.

In the Philippines both players begin at once, each scooping a hole of their own. After a round the shells are counted back into the holes, seven to each, and a hole that cannot be filled is burnt, out of play; so the game can run on until one player has nothing left.

> The board and shells are made for the hall. Here both begin at once as in the Philippines: each chooses a hole unseen and the two scoops are sown together; the rounds with burnt holes are under Options.

## A turn

```mermaid
flowchart TD
    O(["The opening: you and the Scribe each choose a hole, unseen"]) --> T["Both scoops are sown together, a shell each in turn"]
    T --> F["Whoever finishes first moves next (a dead heat: a toss)"] --> S
    S(["Your turn"]) --> P["Take all the shells from one of your holes"]
    P --> W["Sow clockwise, one to a hole, into your store, past the Scribe's"]
    W --> L{"Where does the last shell fall?"}
    L -->|"your store"| S
    L -->|"a hole that held shells"| R["Pick them all up"] --> W
    L -->|"an empty hole of yours"| X["Take it and the shells opposite into your store"] --> G
    L -->|"an empty hole of the Scribe's"| G{"A side with no shells?"}
    G -->|no| N["The Scribe's turn"] --> S
    G -->|yes| E(["Shells left go to their side; most in store wins (or, in a match, fill the holes again)"])
```

## The rules as played here

1. Each of you has seven holes, seven shells in each, and a store at your left. Both of you start at once: each chooses a hole to scoop without seeing the other's, and the two scoops are sown together, a shell each in turn. Whoever finishes sowing first moves next (if you finish together, a toss decides); then you take turns.
2. Take all the shells from one of your holes and sow them one at a time clockwise: along your row toward your store, into your store, then along the Scribe's row, and round again, skipping the Scribe's store.
3. Where the last shell falls decides what happens. In your store: move again. In a hole that already held shells, on either side: pick them all up and sow on from there. In an empty hole of your own: take the shells in the Scribe's hole opposite, with your last shell, into your store, and your turn ends. In an empty hole of the Scribe's: your turn ends.
4. When either player has no shells left in their holes, the round ends and the shells still in holes go to the store of the side they are on.
5. The most shells in store wins. (The match of several rounds, with burnt holes, is under Options.)

**Source:** Sungka as Wikipedia gives it: seven holes and seven shells, clockwise sowing into one's own store, relay sowing, a move again from the store, the capture from an empty hole of one's own, the round's end, and later rounds with burnt holes. The opening played at once and the first to finish moving next are from Mancala World. Choosing unseen (in person a player may start a moment late to answer the other), sowing the two scoops a shell each in turn, a toss for a dead heat, a last shell in the store ending the opening sowing without another move, every round opening the same way rather than the loser starting it, and the limit of twelve rounds in a match are our own.

### Rule choices

- **Sungka:** after Wikipedia: seven holes a side and seven shells in each; clockwise sowing through one's own store and past the other's; a last shell in one's own store moves again, in a hole that held shells sows on, in an empty hole of one's own takes the hole opposite with it; a side with no shells ends the round, the rest going to their own side. Match play (Options) refills the holes from the store, seven to a hole from the left, burning those that cannot be filled, until a player cannot fill one (or twelve rounds). Both players open at once and whoever finishes first moves next, as Mancala World gives it. Our choices: each chooses a hole unseen (in person, Mancala World notes, one may start a moment late to answer the other), the two scoops are sown a shell each in turn, a dead heat goes by a toss, a last shell in the store ends the opening sowing without another move, and every round opens the same way.

### Game

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| One round | the default |
| Rounds, with burnt holes |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/sungka-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/sungka-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Method:** Shared search: negamax with alpha-beta; captures played out at the leaves; iterative deepening; time budget per level. See [the Scribe](../scribe.md).

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 17–3 | 12–8 | 20 each, seats swapped; Fair against Fair 9–11, the first seat winning 9, now that both open at once (taking turns from the start, the first seat won all 40) |

**Game by game:** Shells in each store, and a little for shells on one's own side. A turn is searched whole, every move again from the store included, and the relays make every move a long one to look ahead through. In the opening it chooses without looking at your hole: it tries each of its holes against every one you might choose, weighs the shells banked and, most of all, who moves next, and picks at random among the best (Gentle picks any)

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** the Philippine mancala; boards often carved like a boat; seven holes a side, a store at each end, the *ulo* (head); cowries, pebbles or tamarind seeds; congkak, congklak, dakon, chonka, chongka; clockwise sowing through one's own store, relay sowing, a move again from the store, capture from an empty hole of one's own; both players beginning at once; later rounds with burnt holes **Source:** Wikipedia, Sungka
- **Claims:** the first move played at once; the first to finish starting the second move; a player may start a moment late to answer the other (here each chooses unseen instead) **Source:** Mancala World, Sungka

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/sungka.js`](../../src/rules/sungka.js) |
| Table presenter | [`src/hall/table-sungka.js`](../../src/hall/table-sungka.js) |
| 3D model | [`src/hall/build-sungka.js`](../../src/hall/build-sungka.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
