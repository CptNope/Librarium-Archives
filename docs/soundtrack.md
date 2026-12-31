# The soundtrack

The Archives have their own music: a quiet piece for the entrance hall, with a hushed choir and a little Latin, an instrumental piece for each of the seven wings, and the main theme, an orchestral overture with a chanted Latin choir, which plays under the credits. Each of those comes in two takes. The entrance hall and Wings I to IV also have four pieces each with names of their own, and the Merchanary, the merchant's stall in the lobby, has a song to itself, all picked by Alexander Massar from a large batch made in December 2026. That is 39 tracks and nearly two hours in all. Jeremy Anderson made them with [Suno](https://suno.com) (models v6 and v6.1) on a Pro plan, for Librarium Games. Songs made while subscribed to Pro belong to the person who made them and may be used commercially ([Suno: "Does Suno own the music I make?"](https://help.suno.com/en/articles/2416769)). Only songs from the free plan must credit Suno, so the credits roll does not name it. Under Suno's terms in force since 3 September 2026, commercial use covers songs downloaded through Suno within the plan's monthly allowance: a new or replaced track should be downloaded that way.

## What plays where

| When | Music |
| --- | --- |
| Your first click, tap or key | **The Entrance Hall** (3:35) fades in. A link to an exhibit further in starts that wing's music instead |
| Walking into another wing, or back to the entrance | a 2.5-second crossfade to its music, once you have been there 2.5 seconds |
| Stopping at the Merchanary | **Honey Seller**, for as long as you stay at the stall; walking past does not start it |
| A piece ends | the next piece of the same place, in the order of the list |
| Coming back, on the same visit or a later one | each place carries on with the piece after the last one heard there (kept in the visitor's own browser) |
| The credits | **Librarium (Main Theme)** from the start (1:47, then its second take, 1:38). Closing them crossfades back to the music of where you stand |
| Seated at a table | the same piece, at a little under half volume |
| The tour reading a placard aloud | lower still, under the voice |
| The tab hidden | paused |

## The soundtrack panel

The music button (a pair of notes, top right, left of the speaker) opens the soundtrack panel. Hovering the button names the piece playing; a slash across it means the music is paused.

| In the panel | What it does |
| --- | --- |
| The piece playing | Its title, with its take or its place, a bar to drag (or arrow along) to any point in it, and the time |
| Play / Pause | Pause keeps your place; Play picks up there. Paused is remembered for your next visit |
| Previous / Next | The piece before or after in the list. Previous goes back to the start of the piece first, if it is more than a few seconds in |
| **Follow the hall** | The music of wherever you walk, as in the table above. This is how a visit starts |
| **In order** | Every piece in turn, down the list, wherever you are. Picking a piece, Previous or Next switches to this; Follow the hall switches back |
| The list | All thirty-nine pieces: the entrance hall, the Merchanary, the wings, and the main theme under Credits, each with its length. Pick one to hear it at once; the one playing is marked |
| **Roll the credits** | Opens the credits (below) |

Esc or × closes the panel; the music carries on. The speaker button is apart from all this: it still mutes the sound effects and the read-aloud voice. On a phone at a table the music button folds away to leave room for the table's own bar; the music carries on, and the panel is there again in the hall.

## The credits

The credits roll over the hall like the end of a film, while the main theme plays: who the Archives were made for, with Librarium Games' own games; every exhibit, wing by wing, with its date; the soundtrack; what the hall is built with; and who built it. They take about a hundred seconds, the length of the theme's first take, and end on a card with **Back to the hall**.

| | |
| --- | --- |
| Opening them | **Roll the credits** on the lectern at the end of the hall, beside Visit Librarium Games, or at the foot of the soundtrack panel |
| Moving through them | Wheel, drag, the arrow keys, Page Up and Down, Home and End. The roll holds where you leave it for a few seconds, then carries on |
| Pause | Holds the roll until you press it again (Roll on) |
| Reduced motion | The roll does not move by itself; it is a page to scroll, and Pause is not shown |
| Closing | Esc, ×, or Back to the hall. The music goes back to where you are, or to In order if you had picked a piece. Paused music stays paused, and the credits roll in silence |

The exhibits listed come from the hall's own data, so the credits stay right as exhibits are added. `src/hall/19c-credits.js` builds them.

## The tracks

| File | Title | Length | Style |
| --- | --- | --- | --- |
| `lobby-a.mp3` | The Entrance Hall | 3:35 | Ambient fantasy exploration score, after the calm travelling music of open-world role-playing games: warm low strings, harp arpeggios, flute and oboe, a distant hushed choir humming and softly chanting Latin; no drums or brass; 70 bpm |
| `lobby-b.mp3` | the same, second take | 3:28 | |
| `wing1-a.mp3`, `-b` | Wing I: The First Boards | 1:43, 2:19 | Ancient Near East: frame drum, oud, ney and drone; 70 bpm |
| `wing2-a.mp3`, `-b` | Wing II: Strategy Takes the Table | 2:54, 3:08 | Guqin and lyre, East and West; 72 bpm |
| `wing3-a.mp3`, `-b` | Wing III: Kings, Cards and Courts | 2:38, 2:32 | Medieval and Renaissance: hurdy-gurdy, lute, recorder; 80 bpm |
| `wing4-a.mp3`, `-b` | Wing IV: Printed Boards and Parlour Tables | 2:15, 2:07 | Baroque and classical chamber music: harpsichord and string quartet; 84 bpm |
| `wing5-a.mp3`, `-b` | Wing V: The Modern Board Game | 2:25, 2:29 | Early 1900s parlour music: upright piano, clarinet, brushes; 92 bpm |
| `wing6-a.mp3`, `-b` | Wing VI: Games of the World | 2:46, 3:15 | World fusion: kora, koto, marimba; 85 bpm. The second take was made in December 2026: the first one was cut off by Suno at exactly one minute |
| `wing7-a.mp3`, `-b` | Wing VII: Games of Reason | 2:32, 2:35 | The first is clockwork: celesta, music box, pizzicato strings, 88 bpm. The second is lamplight: felt piano in canon, vibraphone, clarinet, muted strings |
| `lobby-long-corridor.mp3` | The Long Corridor | 3:22 | Walking pizzicato bass, with oboe and bassoon trading phrases; 84 bpm |
| `lobby-keepers-keys.mp3` | The Keeper's Keys | 3:14 | Bass clarinet, soft pizzicato cellos and tiny bells; 74 bpm |
| `lobby-across-the-threshold.mp3` | Across the Threshold | 3:32 | A quiet start and a long rise to strings and horn; 68 bpm |
| `lobby-old-atlas.mp3` | The Old Atlas | 3:37 | Dulcimer and whistle over a low string drone; 72 bpm |
| `merchanary-honey-seller.mp3` | Honey Seller | 2:35 | Hand drum, two lutes and claps; 106 bpm. The Merchanary's own song |
| `wing1-tell-of-the-ancients.mp3` | Tell of the Ancients | 3:29 | Solo santur with long decays; 56 bpm |
| `wing1-market-at-babylon.mp3` | Market at Babylon | 3:06 | Santur, darbuka and oud; 104 bpm |
| `wing1-scribes-hour.mp3` | The Scribe's Hour | 3:39 | A single oud, slow, in an old mode; 64 bpm |
| `wing1-lapis-and-shell.mp3` | Lapis and Shell | 3:30 | Santur tremolo, low oud and finger cymbals; 66 bpm |
| `wing2-falling-petals.mp3` | Falling Petals | 3:23 | Guzheng and xiao; 62 bpm |
| `wing2-lotus-pond.mp3` | Lotus Pond | 3:32 | Guzheng, dizi and small bells; 66 bpm |
| `wing2-harbour-of-alexandria.mp3` | Harbour of Alexandria | 3:18 | Kithara, oud and flute; 86 bpm |
| `wing2-red-cliff.mp3` | The Red Cliff | 3:22 | War drums, erhu and pipa; 112 bpm |
| `wing3-bishops-diagonal.mp3` | The Bishop's Diagonal | 3:26 | Portative organ and vielle, with sly chromatic turns; 84 bpm. The last chord is faded, as Suno stopped it just short of silence |
| `wing3-chess-for-a-duchess.mp3` | Chess for a Duchess | 3:24 | Virginals and viola da gamba; 80 bpm |
| `wing3-court-of-the-sun.mp3` | Court of the Sun | 2:59 | Lutes, tambourine and recorders; 104 bpm |
| `wing3-tavern-of-the-four-suits.mp3` | Tavern of the Four Suits | 3:04 | Hurdy-gurdy, fiddle, bodhrán and tambourine; 116 bpm |
| `wing4-last-dance-of-vienna.mp3` | The Last Dance of Vienna | 3:34 | A slow waltz for string quintet; 84 bpm |
| `wing4-wax-seal.mp3` | The Wax Seal | 3:24 | Dark harpsichord and low strings; 70 bpm |
| `wing4-letters-by-post.mp3` | Letters by Post | 3:38 | Flowing fortepiano with solo cello; 78 bpm |
| `wing4-lisbon-lottery.mp3` | Lisbon Lottery | 3:32 | Baroque guitar and violin, with light castanets; 92 bpm |
| `credits-a.mp3` | Librarium (Main Theme) | 1:47 | Epic orchestral overture: deep male choir chanting in unison, war drums and taiko, low brass and horns, soaring strings; D minor, 90 bpm. Until 0.44.0 it was the opening theme, played at the first click |
| `credits-b.mp3` | the same, second take | 1:38 | |

The entrance hall's words, sung softly between instrumental passages, are original Latin written for the Archives:

> Lumen in libris / Silentium aulae … Lente ambulamus / Memoria ludorum

(Light in the books, the silence of the hall … slowly we walk, the memory of games.)

The main theme's words, also original Latin:

> Ludus antiquus, vigila / Tabula, alea, charta / Lumen in umbra, memoria / Librarium, Librarium! … Surgite, lusores! / Aperite portas! / Ludus aeternus vivit / Librarium!

(Wake, ancient game: board, dice, card; a light in the dark, memory. Rise, players! Open the gates! The game lives for ever.)

## The files

The tracks are in `music/` as stereo MP3s at about 100 kbps (LAME's VBR `-V 7`), which every browser plays and every host serves: 76 MB for all thirty-nine, half the size of the downloads. A visitor only ever fetches the piece that is playing, about 2 MB. They were levelled to the same loudness (−16 LUFS; the entrance hall and the Merchanary −17, as quiet as their room; the main theme −15) so that crossing an arch never jumps in volume. To redo them from the masters:

```bash
# the MP3s downloaded from Suno, renamed lobby-a.mp3, lobby-b.mp3, wing1-a.mp3 … as in the table above
# (any that are missing are skipped, so one piece can be replaced on its own)
node tools/encode-music.mjs path/to/masters     # needs ffmpeg
```

The masters are not kept in the repository; they are in the Suno workspace.

## How it is built

`src/hall/19b-music.js` (the `music` module) streams each piece through an `<audio>` element, so nothing is fetched until it plays and a piece starts before it has all arrived. Two of them take turns, so one piece can fade out as the next fades in, and each runs through a Web Audio gain node, since iOS ignores an audio element's own volume. Both are woken inside the first click, as iOS will only start audio from one.

Where the files are:

- **The website** (GitHub Pages): `music/` beside `index.html`. The service worker leaves them to the network rather than caching them, as a browser fetches audio in ranges a cache cannot hold.
- **WordPress**: the plugin ships them in `assets/music/` and points the hall at them with `data-music` on `#lm-app`.
- **The single-file artifact** (`dist/artifact.html`): the music is not inlined. Published with `music/` beside it, it plays; without, the first piece fails to load and the music button hides itself.
