# Proposed exhibits

Games suggested for the Archives that aren't built yet. Each one is written up with what the sources say, where it would go in the hall, how it would play, and what still has to be checked. When an exhibit is built, its entry moves to [the exhibits guide](exhibits.md) and its sources to [fact-check](fact-check.md).

The five suggested by Librarium Games in 0.66.0 (Nain Jaune, Bell and Hammer, L'Attaque, Ganjifa as a playable table, and Zohn Ahl) are built: see [the exhibits guide](exhibits.md) and [fact-check](fact-check.md#five-suggested-by-librarium-games-0660).

## Wing VII: Games of Reason (proposed)

A seventh wing beyond the closed arch, for the puzzles and two-player games that mathematicians made, solved or named: from the tangram craze of 1817 to the paper-and-pencil games of the 1960s. The hall has no wing like it. Wing V's Dots and Boxes and Hex are its nearest neighbours, and Peg Solitaire in Wing IV shows how a one-player table works at the Archives (a Hint that can solve it from anywhere solvable).

**In the hall.** Laid out as `layoutHall()` would place it: the closed arch at the end of Wing VI opens into Wing VII, the first exhibit stands 7 m past it, eight exhibits 5.5 m apart on alternate sides, and the hall closes 10.5 m after the last, with the lectern and the closed arch moved to the new end. The wing is 56 m long; the hall grows from 676.5 m to 732.5 m (2,403 ft). Sheet [A-107](blueprints/librarium-A-107-wing-vii-proposed.svg) draws it, dashed and marked proposed, from [`tools/layout/proposed-wing-vii.json`](../tools/layout/proposed-wing-vii.json). Banner: *Games of Reason*, c. 1813 – 1969 CE.

| Tag | Exhibit | Date | Where | Players | The Scribe |
|---|---|---|---|---|---|
| 701 | Tangram | by 1813 | China, then Europe and America | 1 | Hints by placing a piece of a known solution |
| 702 | The Icosian Game | 1857 | Dublin | 1 (or 2) | Hints from a search for the cycle |
| 703 | The Fifteen Puzzle | 1880 | New York State | 1 | Solves from any solvable position; tells you when it can't be solved |
| 704 | The Tower of Hanoi | 1883 | Paris | 1 | The recursive solution, step by step |
| 705 | Nim | named 1901 | Harvard | 2 | Plays perfectly at Sharp (the nim-sum) |
| 706 | Kayles | by 1907 | England | 2 | Plays perfectly at Sharp (Grundy values) |
| 707 | Sprouts | 1967 | Cambridge | 2 | Searches small games; the hardest table to build |
| 708 | Sim | 1969 | United States | 2 | Plays the solved game at Sharp |

### 701 Tangram (by 1813, China)

**Sources.** The oldest surviving book of tangram figures was published in China in 1813, and tangram books appeared across Europe and in America during 1817 and 1818: a craze. Sam Loyd's *The Eighth Book of Tan* (1903) invented an ancient history for it that is still repeated, and the placard should say so (Slocum, *The Tangram Book*).
**At the table.** Seven pieces in a lacquered box and a figure to fill. Drag, turn and flip pieces into the silhouette; the figure lights when filled. A choice of figures from the 1813 book and the 1817 European editions.
**To check.** Which figures are in the 1813 book and the 1817 London editions, and the wording of the Loyd note.

### 702 The Icosian Game (1857, Dublin)

**Sources.** Invented by William Rowan Hamilton in 1856, shown at the British Association's Dublin meeting in 1857, and sold by Jaques of London from 1859, flat and as a solid dodecahedron (*The Travellers Dodecahedron, or a voyage around the world*). It was no commercial success, but it gave Hamiltonian cycles their name.
**At the table.** The flat board: twenty pegs at the twenty cities of a dodecahedron's graph. Lay a cord through every city once and come home. Hamilton's two-player challenge (one player sets the first five cities, the other completes the tour) as an option.
**To check.** The board's city letters, and Hamilton's own rules for the two-player version, from the Jaques instructions.

### 703 The Fifteen Puzzle (1880, New York State)

**Sources.** Made by Noyes Palmer Chapman, the postmaster of Canastota, New York, and the craze of 1880: from January in America to April in Europe, over by July. Sam Loyd's later claim to have invented it is false (Slocum and Sonneveld, *The 15 Puzzle*, 2006).
**At the table.** A wooden tray of fifteen numbered blocks. Slide them into order. Half of all scrambles can't be solved, which was the craze's cruel joke; the table deals solvable ones, and the placard explains the parity.
**To check.** The tray and numerals of an 1880 set.

### 704 The Tower of Hanoi (1883, Paris)

**Sources.** Édouard Lucas, published in 1883 as found by "Professor N. Claus (of Siam)", an anagram of Lucas d'Amiens, with a legend of a temple tower of sixty-four golden discs. The original box had eight discs; the least number of moves is 2ⁿ − 1.
**At the table.** Three pegs and eight discs (three to eight, chosen at the table). Move the tower one disc at a time, never a larger on a smaller. A move counter against the least possible.
**To check.** The box and wording of the 1883 edition (the instruction text survives).

### 705 Nim (named 1901, Harvard)

**Sources.** Take-away games are old, but the name and the complete theory are Charles L. Bouton's, in *Annals of Mathematics* in 1901: write each heap in binary and add without carrying. It is counted as the start of combinatorial game theory.
**At the table.** Heaps of counters, or matches in rows as in *Last Year at Marienbad* (1961). Take any number from one heap; whoever takes the last wins, or loses in the misère game (an option).
**To check.** Bouton's own starting heaps and the misère rule as he gives it.

### 706 Kayles (by 1907, England)

**Sources.** Kayles is usually credited to Henry Dudeney, from *The Canterbury Puzzles*, whose first edition is 1907 (some sources say 1908). Knuth's index of the Dudeney–Loyd columns lists Loyd's "daisy game", Kayles with thirteen petals, in 1896–97. Its theory came with Sprague and Grundy's in the 1930s; Guy and Smith solved it.
**At the table.** A row of skittles. Bowl down one, or two side by side; whoever knocks down the last wins.
**To check.** Which came first, Dudeney's puzzle or Loyd's daisy, and the exact date of each. The exhibit's date and credit wait on this.

### 707 Sprouts (1967, Cambridge)

**Sources.** John Horton Conway and Michael S. Paterson at Cambridge, 1967, made famous by Martin Gardner's *Mathematical Games* column of July 1967. Every game ends, though each move adds a spot.
**At the table.** Spots on paper. Draw a line joining two spots (or a spot to itself) without crossing a line, and put a new spot on it; no spot may have more than three lines. Whoever can't move loses.
**To check.** It is the hardest of the eight to build: lines drawn freehand on paper need a way to tell which regions they cut. A simpler first version could play three to five spots.

### 708 Sim (1969, United States)

**Sources.** Gustavus J. Simmons, "The game of SIM", *Journal of Recreational Mathematics* 2(2), 1969; in Martin Gardner's column in 1973. It rests on a fact of Ramsey theory: colour every line among six points and a one-colour triangle cannot be avoided.
**At the table.** Six dots in a hexagon and fifteen lines to claim, in two colours. Whoever first completes a triangle of their own colour loses. The second player wins with perfect play, which the Scribe knows at Sharp.
**To check.** Simmons's article for his own wording of the rules.

### What it would take

- Four solitaire tables, like Peg Solitaire: a Hint that solves, a move counter, no online play (or a race online, both solving the same scramble).
- Four two-player tables that the Scribe can play perfectly at Sharp, and online play for all four.
- A banner, a sign over the new arch, and placards checked against the sources above, as for every exhibit.
- Print and play: all eight need only paper, counters or a few pieces, so all eight print.
