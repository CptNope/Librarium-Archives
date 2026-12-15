<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Ganjifa

**Wing VI · Games of the World** · 16th century CE · Persia and Mughal India

[← Hanafuda](koikoi.md) · [All games](README.md) · [Ma Diao →](madiao.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 3 players |
| Rules | Rules partly reconstructed |
| How we know them | Partly reconstructed (Chatto, Wilkins, McLeod) |
| Family | [Cards](README.md#cards) |
| Exhibit id | `ganjifa`: `[librarium_archives start="ganjifa"]` |
| Played | **By day** · By night |

## At a glance

```mermaid
mindmap
  root(("Ganjifa"))
    f0["Mughal pack"]
      v0["96 cards, eight suits"]
    f1["Court cards"]
      v1["Mir and wazir"]
    f2["Dashavatara"]
      v2["Ten suits, the avatars of Vishnu"]
    f3["Game here"]
      v3["Three players, by day or by night"]
    s["Rules"]
      sv["Rules partly reconstructed"]
```

| | |
| --- | --- |
| Mughal pack | 96 cards, eight suits |
| Court cards | Mir and wazir |
| Dashavatara | Ten suits, the avatars of Vishnu |
| Game here | Three players, by day or by night |

## The placard

Ganjifa are round cards, painted by hand and lacquered. They came to India from Persia and were popular at the Mughal court in the 16th century: in 1527 the emperor Babur sent a pack as a gift. Court packs were made of ivory inlaid with stones, or of tortoiseshell; bazaar packs of wood, palm leaf, stiffened cloth or pasteboard.

A Mughal pack has 96 cards in eight suits of twelve: ten numerals and two court cards, the mir (king) and the wazir (minister). The suits are slaves, crowns, swords, red gold coins, harps, bills of exchange, white gold coins and cloth. In Dashavatara packs the ten suits are the ten avatars of Vishnu, from the fish and the tortoise onwards.

The game is for three or more players, each for themselves, taking tricks without trumps. In half the suits the numerals rank backwards, the ace highest, and which suit leads depends on whether the game is played by day or by night. Western cards and their games pushed ganjifa aside in the 20th century, but it is still painted in Sawantwadi, Odisha and Bishnupur, among other places.

> Our own paintings after the style of Mughal packs. The game at this table is a modern reconstruction from English and Indian accounts of the 19th to the 21st centuries: the order of the cards, the opening by the mir, the hukm and the rule of following are theirs, but how they scored and some of the leads are not recorded well, and the hall fills those gaps.

## A turn

```mermaid
flowchart TD
    D(["Three players, 32 round cards each; no trumps"]) --> O["The holder of the mir of red gold (by day) or white gold (by night) plays it with one card; the others throw two each; the opener takes the six"]
    O --> L{"Does the leader hold a hukm, a card sure to win?"}
    L -->|yes| H["Lead a hukm"] --> F
    L -->|no| B["The hand is shuffled, and the player on the right draws the lead"] --> F
    F["Each in turn: beat the winning card if you can, with a higher card of the suit led; if not, play anything"] --> W["The highest card of the suit led wins; its taker leads"]
    W --> E{"Hands empty?"}
    E -->|no| L
    E -->|yes| P["Each pays every player with more tricks the difference"]
    P --> G{"Four deals played?"}
    G -->|no| D
    G -->|yes| X(["Most counters wins"])
```

Seats: You, East, West.

## The rules as played here

1. Three players: you, and East and West, played by the Scribe; each for themselves. 96 round cards in eight suits of twelve: the mir (king), the wazir (minister) and the numerals one to ten. There are no trumps. Each player is dealt 32.
2. In slaves, crowns, swords and white gold the numerals rank ten (highest) down to one; in red gold, harps, bills and cloth they run backwards, one highest. The mir and then the wazir are above them in every suit.
3. By day the player holding the mir of red gold opens; by night, the mir of white gold. They play it with one other card of their choice, and the others each throw two cards to it: the opener takes those six cards as the first trick.
4. The player who wins a trick leads the next. A leader who holds a hukm, a card that must win (the highest card of its suit still unplayed), must lead one. With none, the leader shuffles their hand and the player on their right draws the card to lead, unseen.
5. If you can beat the card winning the trick, you must, with a higher card of the suit led. If you cannot, play any card you like: you need not follow suit. The highest card of the suit led wins.
6. After each deal every player pays each player who took more tricks the difference, one counter a trick. After four deals the most counters wins.

**Source:** The Mughal pack and its order, the opening by the mir of red gold (day) or white gold (night), the hukm and the rule of following, after Wikipedia (Chatto 1848, Wilkins 2002, McLeod on pagat.com, Maudranalay). Leading a hukm when you hold one stands for the old leads (the winning sequence and utari); the deni lead, the akheri and the final challenge game are left out, and the payment of the difference in tricks between every two players is the hall's reading of "the loser pays the difference".

### Rule choices

- **Ganjifa:** a modern reconstruction after the accounts Wikipedia gathers (Chatto 1848, Wilkins 2002, McLeod, Maudranalay): three players, 32 cards each from the 96-card Mughal pack, no trumps. Mir and wazir top every suit; the numerals run ten down to one in slaves, crowns, swords and white gold, and one down to ten in red gold, harps, bills and cloth. The holder of the mir of red gold (by day) or white gold (by night) plays it with a card of their choice, and the others throw two each to it, as the first trick. A leader holding a hukm (the highest unplayed card of a suit) must lead one; with none, the lead is drawn at random from their hand, as the player on their right draws it unseen. A player who can beat the winning card must; otherwise any card may be played. Each deal, every player pays each player with more tricks the difference; four deals. The deni lead, the akheri and the final challenge game are left out.

### Played

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| By day | the default |
| By night |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 or 3 people, on their own devices; the Scribe plays any seat left over (see [Online play](../online.md#tables-for-three-or-four)) |
| Undo | No |
| Hint | No |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/ganjifa-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/ganjifa-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Method:** Hidden information: plays only from what it can see; L'Attaque, from the fights it has seen; Salvo, from the shots it has fired; Liar's Dice, from its own dice and the bids; Durak, from its own hand and the table; Kriegspiel, blind: from its own pieces and the umpire's words. See [the Scribe](../scribe.md).

**Games with hidden cards and tiles:** Throws its weakest cards to the opening: those furthest from ever being a hukm. Leads the hukm of its longest suit, so the next card down may become a hukm in turn. Following, it plays the hukm of the suit when it holds it, the cheapest winner when it plays last, and otherwise its highest winner; when it cannot win it throws its least useful card. With no hukm the lead is drawn at random, as the rules say, so the cards decide much: Sharp plays as Fair, since playing sampled deals out did no better

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** Persian origin, popular at the Mughal court in the 16th century; Babur sent a pack in 1527; ivory with stones, tortoiseshell, and cheap packs of wood, palm leaf, cloth or pasteboard; 96 cards in 8 suits of 12, mir and wazir; the eight suits named; Dashavatara's ten avatars; three or more players, tricks, no trumps, reversed suits, day and night leads; decline in the 20th century; still made in Sawantwadi, Odisha, Bishnupur and elsewhere **Source:** Wikipedia, Ganjifa; WOPC, Ganjifa
- **Claims:** A trick game without trumps for three or more; no need to follow suit when one cannot win; mir then wazir highest, the numerals reversed in barat, red gold, cloth and harps in Indian Mughal packs; the holder of the mir of red gold leads by day, of white gold by night; the opening trick of the mir and a low card, the others throwing two each; the hukm; the loser paying the difference in tricks **Source:** Wikipedia, Ganjifa (citing Chatto 1848, Wilkins 2002, McLeod 1997, Maudranalay, Jaffur Shurreef); pagat.com, Ganjifa

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/ganjifa.js`](../../src/rules/ganjifa.js) |
| Table presenter | [`src/hall/table-ganjifa.js`](../../src/hall/table-ganjifa.js) |
| 3D model | [`src/hall/build-card-room.js`](../../src/hall/build-card-room.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
