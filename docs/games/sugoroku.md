<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Sugoroku

**Wing VI · Games of the World** · by c. 1700 CE · Japan · a picture race to Kyoto

[← Gomoku](gomoku.md) · [All games](README.md) · [Hanafuda →](koikoi.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with friends at one screen or online, 2, 3 or 4 players |
| Rules | Still played |
| How we know them | Still played |
| Family | [Roll and move on a printed track](README.md#roll-and-move-on-a-printed-track) |
| Exhibit id | `sugoroku`: `[librarium_archives start="sugoroku"]` |

## At a glance

```mermaid
mindmap
  root(("Sugoroku (the Tōkaidō)"))
    f0["Players"]
      v0["Two to four"]
    f1["Pieces"]
      v1["One die, one piece each"]
    f2["The road"]
      v2["53 stations, Edo to Kyoto"]
    f3["Finish"]
      v3["Agari, by an exact throw"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Players | Two to four |
| Pieces | One die, one piece each |
| The road | 53 stations, Edo to Kyoto |
| Finish | Agari, by an exact throw |

## The placard

A sheet of woodblock pictures, one die, and a road. E-sugoroku, picture sugoroku, is a cousin of the Goose and of Snakes and Ladders, and in Edo-period Japan it was sold by the sheet. By about 1700 the favourite kind was a journey, and the favourite journey was the Tōkaidō, the highway from Edo, now Tokyo, to Kyoto, with its fifty-three stations. Nearly every sheet begins at the bridge of Nihonbashi. The finish is called agari.

The great print designers drew them. Hiroshige, whose views of the fifty-three stations are among the best-known prints in the world, made Tōkaidō boards in the 1850s, one of them after a comic novel about two hopeless travellers. Other sheets follow a career, a kitchen, a theatre or the gods.

The name is borrowed. An older game, ban-sugoroku, was a kind of backgammon, and had nearly died out by then. The pictures on this sheet are the hall's own.

## A turn

```mermaid
flowchart TD
    S(["Your turn"]) --> W{"Held at a station?"}
    W -->|yes| O["Miss this turn"] --> N["The next player"] --> S
    W -->|no| T["Throw one die and move along the road"]
    T --> K{"Where?"}
    K -->|Mariko| T
    K -->|"a ferry"| F["On to the next station"] --> N
    K -->|"a barrier, a river, a wrong road"| B["Lose a turn, or go back"] --> N
    K -->|"any other station"| N
    K -->|"Kyoto, exactly"| X(["Agari: you win"])
```

## The rules as played here

1. Travel from the bridge at Nihonbashi, in Edo, to Kyoto, along the fifty-three stations of the Tōkaidō road. Throw the die and move your piece that many stations.
2. Some stations help or hinder. The ferries at Kawasaki (2) and Miya (41) carry you on to the next station. At Mariko (20) you stop for yam soup and throw again.
3. You miss a turn at the Hakone barrier (10), at the Ōi river (23), which had no bridge, and at Seki (47), where you go aside to the shrines at Ise. The Arai barrier (31) turns you back one station, and at the Kusatsu crossroads (52) you take the wrong road, back to 50.
4. The first to reach Kyoto by an exact throw wins. That is agari, the finish. Throw too many and you go back by what is left over.
5. Two, three or four can play: choose how many in Options, and whether the Scribe or a friend takes each seat.

**Source:** The road and its stations are those of the Edo-period boards. Every printed sheet had its own penalties, or none; the barriers, ferries and river here are real places on the road, but which stations help and hinder, and how, is the hall's choice.

### Rule choices

- **Sugoroku:** the road and its fifty-three stations are historical, and so are the barriers, ferries and river. Which of them help and hinder, and how, is the hall's choice, as every printed sheet had its own. The pictures were drawn for the hall; no old sheet is copied.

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
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/sugoroku-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/sugoroku-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

Nothing to decide: the die does it all, at every level.

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** travel boards popular from about the end of the 17th century; Nihonbashi to Kyoto; agari; Hiroshige's boards of 1855 and 1857, the first after Jippensha Ikku's novel; the older ban-sugoroku **Source:** National Diet Library, "Sugoroku Board Games from the Edo Period"
- **Claims:** the stations and their order **Source:** JAANUS; Wikipedia, 53 Stations of the Tōkaidō
- **Claims:** the barriers at Hakone and Arai, no bridge over the Ōi, the sea crossing from Miya to Kuwana **Source:** Japan Search, Tōkaidō gallery

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/boards.js`](../../src/rules/boards.js) |
| Table presenter | [`src/hall/12-presenters.js`](../../src/hall/12-presenters.js) |
| 3D model | [`src/hall/build-boards.js`](../../src/hall/build-boards.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
