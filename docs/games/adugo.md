<!-- Written by tools/build-docs.mjs from the sources. Edit those, then run npm run build:docs. -->

# Adugo

**Wing VI · Games of the World** · traditional · Brazil · the Bororo of Mato Grosso

[← Generala](generala.md) · [All games](README.md) · [Sungka →](sungka.md)

| | |
| --- | --- |
| In the Archives | Playable against the Scribe, or with a friend at one screen or online |
| Rules | Still played |
| How we know them | Still played |
| Family | [Hunt and tafl games](README.md#hunt-and-tafl-games) |
| Exhibit id | `adugo`: `[librarium_archives start="adugo"]` |
| Side | **You lead the dogs** · You play the jaguar · Komikan: you lead the dogs · Komikan: you play the puma |

## At a glance

```mermaid
mindmap
  root(("Adugo (Jaguar and Dogs)"))
    f0["Board"]
      v0["The alquerque square and the den: 31 points"]
    f1["Sides"]
      v1["One jaguar, fourteen dogs"]
    f2["Jaguar wins"]
      v2["Taking five dogs"]
    f3["Dogs win"]
      v3["Leaving it no move"]
    s["Rules"]
      sv["Still played"]
```

| | |
| --- | --- |
| Board | The alquerque square and the den: 31 points |
| Sides | One jaguar, fourteen dogs |
| Jaguar wins | Taking five dogs |
| Dogs win | Leaving it no move |

## The placard

Adugo, "jaguar" in the Bororo language, is a hunt game from Brazil: one jaguar against fourteen dogs. It has been reported among the Bororo of Mato Grosso and other peoples of Brazil, the Pareci and the Guaraní among them, and in Portuguese it is the jogo da onça, the jaguar game. The board is usually scratched into the earth and played with stones.

The board is an alquerque square of five by five points with a triangle on one side, the jaguar's den. The jaguar takes dogs by jumping them, as in draughts, and may take several in one turn; the dogs cannot take at all, and must hem the jaguar in. Five dogs taken wins for the jaguar.

The alquerque board is thought to have come to the Americas with the Spanish, and hunt games on it are played across South America. Komikan, played by the Mapuche of Chile with a puma and twelve dogs, may be the same game, and you can choose it here. Bagh-chal, the tiger game of Nepal in this wing, is a cousin on the same board.

> The board and stones are made for the hall after boards scratched in the earth. The jaguar's chains of jumps follow the Brazilian rules of the jogo da onça; the draw after a hundred moves each is our house rule.

## A turn

```mermaid
flowchart TD
    S(["The jaguar moves first"]) --> J["Jaguar: step along a line, or jump a dog to take it"]
    J --> A{"Another dog to jump from there?"}
    A -->|"yes, and it goes on"| J2["Jump again, taking it"] --> A
    A -->|"no, or it stops"| W{"Five dogs taken?"}
    W -->|yes| JW(["The jaguar wins"])
    W -->|no| D["Dogs: one dog steps along a line"]
    D --> H{"Is the jaguar left with no move?"}
    H -->|yes| DW(["The dogs win"])
    H -->|no| S
```

## The rules as played here

1. You lead the fourteen dogs and the Scribe plays the jaguar. You can change sides, or games, above. The jaguar starts in the middle of the square, the dogs on the half of it away from the den. The jaguar moves first.
2. Pieces move along a line to the next empty point, the den's lines included. Diagonals run only through some points.
3. The jaguar takes a dog by jumping over it along a line to the empty point just beyond, and may go on jumping, taking a dog with each jump, as long as it can. Taking is never compulsory, and the jaguar may stop whenever it likes. Dogs never take.
4. The jaguar wins by taking five dogs. The dogs win by hemming the jaguar in, so that it has no move.
5. After a hundred moves each without a result, the game is drawn.

**Source:** Adugo as the Bororo and other peoples of Brazil play it, after Wikipedia, the Ludii game database and the Brazilian school rules of the jogo da onça: one jaguar and fourteen dogs, the jaguar first, jumps that may go on, five dogs to win. The draw after a hundred moves each is our house rule. Komikan is after Matus (1918–19) and the Ludii game database, with the dogs free to move any way, as it is played now; Matus has the puma take every dog; here five are enough, as at Adugo.

### Rule choices

- **Adugo:** after Wikipedia, Ludii and the Brazilian school rules of the jogo da onça: the alquerque square of 5 × 5 points and the triangular den, joined by the lines that run on from the square, 31 points in all. The jaguar starts in the middle, the fourteen dogs on the half away from the den, and the jaguar moves first. The jaguar may go on jumping after a capture and may stop when it likes; capturing is never compulsory. Five dogs taken wins for the jaguar; a jaguar with no move loses. You choose your side under Options. House rule: a hundred moves each without a result is a draw. A chain of jumps is chosen by where it ends; of two chains ending on the same point, the table offers the one that takes more.

### Side

Chosen at the table under Options. Changing it restarts the game.

| Choice | |
| --- | --- |
| You lead the dogs | the default |
| You play the jaguar |  |
| Komikan: you lead the dogs |  |
| Komikan: you play the puma |  |

## At the table

| | |
| --- | --- |
| The Scribe | Gentle, Fair or Sharp (see [the Scribe](../scribe.md#levels)) |
| Pass-and-play with a friend | Yes |
| Online with friends | Yes, for 2 people, on their own devices (see [Online play](../online.md)) |
| Undo | Yes |
| Hint | Yes |
| Saved and resumed | Yes |
| Print and play | A PDF of the rules, the board and the pieces or cards to cut out: [US Letter](https://cptnope.github.io/Librarium-Archives/print/adugo-letter.pdf) · [A4](https://cptnope.github.io/Librarium-Archives/print/adugo-a4.pdf) |

Keys, the move list, replays and the guide are the same at every table: see [Visiting the Archives](../visiting.md#at-a-table).

## How the Scribe plays

**Method:** Shared search: negamax with alpha-beta; captures played out at the leaves; iterative deepening; time budget per level. See [the Scribe](../scribe.md).

**Measured strength**

| Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- |
| 12–0 | 0–0, 12 drawn | 12 each, sides swapped. Gentle dogs step a dog at random one move in four, and the Fair jaguar took five of them in each of its six games. Sharp and Fair dogs guard one another, and between them no jaguar gets through: every game ran to a hundred moves each. Against dogs that judge as the old Scribe did, the new jaguar won 13 of 40 games at a fixed depth where the old one won 6 |

**Game by game:** Scored for the jaguar: dogs taken; dogs it can jump now; forks, the points one step away from which it could jump two dogs at once; loose dogs, those with an empty point behind them on a line the jaguar can reach, counting more the nearer it is to them; and the field, the empty points it can reach by steps alone (a jaguar with room to roam cannot be hemmed in). Against that, few ways out and being driven into the den. Its jumps are played out at the end of the search. The dogs use the same score turned round, so they learn to close the field and keep a dog behind each do

## Sources

Checked in [the placard fact-check](../fact-check.md):

- **Claims:** *adugo*, "jaguar" in Bororo; one jaguar, fourteen dogs; reported among the Bororo, Pareci, Guaraní and others in Brazil; *jogo da onça*; the board scratched in the earth, played with stones; the alquerque square and a triangular den; the jaguar may chain its captures; five dogs to win; komikan of the Mapuche perhaps the same game; the alquerque board thought to have come with the Spanish **Source:** Wikipedia, Adugo; Ludii, Adugo (after Lima 2004 and Ferreira and others 2008); Ludoteca, Regras do jogo da onça

The sources for every placard are listed in [Historical notes and sources](../sources.md).

## In the code

| | |
| --- | --- |
| Rules and the Scribe | [`src/rules/adugo.js`](../../src/rules/adugo.js) |
| Table presenter | [`src/hall/table-adugo.js`](../../src/hall/table-adugo.js) |
| 3D model | [`src/hall/build-adugo.js`](../../src/hall/build-adugo.js) |
| Placard | [`src/hall/09-exhibit-data.js`](../../src/hall/09-exhibit-data.js) |
