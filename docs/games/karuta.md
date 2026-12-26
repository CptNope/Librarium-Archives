<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Karuta

**Wing VI · Games of the World** · competitions since 1904 CE · Japan · Hyakunin Isshu

[← Hanafuda](koikoi.md) · [All games](README.md) · [Ganjifa →](ganjifa.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Games of touch](README.md#games-of-touch) |
| Exhibit id | `karuta`: `[librarium_archives start="karuta"]` |
| Match | **Ten cards each** · Ten each, unhurried · Twenty-five each |

## At a glance

```mermaid
mindmap
  root(("Karuta (the Hundred Poems)"))
    f0["Poems"]
      v0["One hundred, by a hundred poets"]
    f1["On the mat"]
      v1["Fifty cards; fifty more are read"]
    f2["Told by one syllable"]
      v2["Seven poems"]
    f3["Wins"]
      v3["The first side with no cards left"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Poems | One hundred, by a hundred poets |
| On the mat | Fifty cards; fifty more are read |
| Told by one syllable | Seven poems |
| Wins | The first side with no cards left |

## The placard

Someone reads a poem aloud. Two players kneel over fifty cards, each with the last words of a poem, and the first to touch the right one takes it. The best do not wait for the last words, or even the second line. Seven of the hundred poems can be told from all the others by a single syllable.

The poems are the Hyakunin Isshu, one each by a hundred poets, gathered by Fujiwara no Teika in the 13th century. Cards of them were a pastime of lords and nobles, until woodblock printing made them cheap enough for everyone in the Edo period. They are still brought out at New Year.

In 1904 the journalist Kuroiwa Ruikō held a competition in Tokyo, and the modern sport grew from it. In 1942 the poems were put aside, since so many are about love, and a patriotic hundred took their place until the war was over. Now the champions, the Meijin and the Queen, are decided every January at Ōmi Shrine in Ōtsu.

> On a competition card there are only kana, without the marks that turn ka into ga. Here the reading is printed too, and the Labels switch takes it away. Both sides' cards face you. The English lines are the hall's own.

## A turn

```mermaid
flowchart TD
    S(["A poem is read"]) --> Q{"Who touches first, and what?"}
    Q -->|"the right card, on your own side"| A["It leaves the mat"]
    Q -->|"the right card, on the other side"| B["It leaves the mat, and you send one of yours across"]
    Q -->|"a wrong card, on the side where the right one is"| R["Nothing: the reading goes on"] --> Q
    Q -->|"a card on the wrong side, or its card is not on the mat"| F["A fault: the other player sends you a card"]
    F --> L{"Is the right card still there to take?"}
    L -->|"yes"| Q
    L -->|"no"| E
    A --> E{"Has a side no cards left?"}
    B --> E
    E -->|"no"| S
    E -->|"yes"| W(["That side wins"])
```

## The rules as played here

1. Each side has ten cards, face up. Each shows the closing words of one of the hundred poems. Ten poems more are read whose cards are not on the mat. Look the cards over for as long as you like, then begin.
2. The reader reads a poem from its first line. Touch the card with its closing words before the Scribe does, on either side of the mat, and it leaves the game. If you do not know the poem, wait: the closing words are read as well.
3. The first side with no cards left wins.
4. Take a card from the Scribe's side and you send one of your own across in its place. The Scribe does the same to you.
5. Touch a card on the wrong side, or any card when the poem's card is not on the mat, and it is a fault: the other player sends you a card. Touching a wrong card on the right side costs nothing.
6. If you both have cards to send, they cancel out. A touch at the same moment goes to the player whose side the card is on.
7. If you think the card is not on the mat, keep your hands still, or press Not on the mat to hear no more.

**Source:** After the competition regulations of the All Japan Karuta Association. A match there has twenty-five cards each, fifteen minutes to learn where they lie, a voice in place of words on a screen, and a limit on how the cards are set out. The match of ten, the button and the Scribe's pace are the hall's.

### Rule choices

- **Karuta:** the regulations of the All Japan Karuta Association for taking, faults, sending and what cancels out, with a fault counted once for each poem. The poem comes up on the screen a syllable at a time, at about the pace of a reader; there is no voice yet. Ours are the match of ten, with ten poems read whose cards are not on the mat; the unhurried match; the Not on the mat button; both sides' cards facing you; two long rows a side on a wide screen, or one for the match of ten, where the regulations have three; and touches within 40 thousandths of a second counted as together. Two people can play online, each hearing the poem on their own device; a card nobody takes is then read again later, which is ours too. It is not offered for two at one screen. The unhurried match is unhurried only against the Scribe. The kana are in the historical spelling, with the voicing marks that competition cards leave out. The English line for each poem was written for the hall.

### Match

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| Ten cards each | the default |
| Ten each, unhurried |  |
| Twenty-five each |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | No |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | No |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/karuta-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/karuta-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

The Scribe decides when it would reach the card as soon as a poem begins, and you race against that. Sharp knows every poem by its first syllables, and fewer of them as the match goes on and fewer poems are left. Fair knows about a third of them before the closing words; for the rest it has to find the card, as a learner does. Gentle always waits for the closing words. All of them now and then touch a wrong card. In the unhurried match the Scribe gives you seven seconds more, and then some.

## Sources

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/karuta.js`](../../src/rules/karuta.js) |
| Table presenter | [`src/hall/table-karuta.js`](../../src/hall/table-karuta.js) |
| 3D model | [`src/hall/build-karuta.js`](../../src/hall/build-karuta.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
