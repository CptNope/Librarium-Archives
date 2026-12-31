# Architecture

The Archives are a static site: one HTML page, one stylesheet, and two scripts on top of three.js r128. There is no bundler and no framework. The same files run on GitHub Pages, inside the WordPress plugin and inlined into a single Claude artifact.

## Files and how they load

```mermaid
flowchart TB
    subgraph page["index.html"]
        direction TB
        fonts["Google Fonts<br/>Almendra SC · Amethysta · Montserrat"]
        css["css/archives.css<br/>every rule scoped under #lm-app"]
        three["three.js r128<br/>(cdnjs, or bundled in the plugin)"]
        rules["js/rules.js<br/>rule engines and the Scribe<br/><i>no rendering, no DOM</i>"]
        hall["js/archives.js<br/>hall, exhibits, tables, navigation, sound"]
    end
    three --> hall
    rules -- "window.LibrariumRules" --> hall
    css --> hall
    hall -- "progress" --> ls[("localStorage<br/>librarium.archives.v1")]
    rules -. "the same file, in a Worker" .-> worker["the Scribe's worker<br/>plans from a copy of the state"]
    hall -- "state" --> worker -- "plan" --> hall
    src["src/rules/*.js · src/hall/*.js"] -- "tools/build-js.mjs" --> rules & hall
    tests["tests/rules.test.mjs<br/>(Node)"] -- "require()" --> rules
    e2e["tests/e2e/hall.e2e.mjs<br/>(Playwright)"] -- "?debug" --> page
    subgraph builds["tools/"]
        art["build-artifact.mjs<br/>→ dist/artifact.html"]
        wp["build-wp.mjs<br/>→ dist/librarium-archives.zip"]
    end
    page --> art
    page --> wp
```

| File | Lines | What lives there |
| --- | ---: | --- |
| `index.html` | ~250 | Markup for the HUD, placard, rail, index dialog and table controls; script order |
| `css/archives.css` | ~460 | All styles, scoped under `#lm-app`; ids are prefixed `lm-`; phone layout by container query |
| `src/rules/` | 82 files | One file per game, plus `00-core.js` (levels, search, Ur, Senet) and `zz-api.js` (saved state, export). `ORDER` lists them |
| `src/hall/` | 163 files | The hall's systems (`00-head.js` … `27-boot.js`), each exhibit's model (`build-*.js`), each table's presenter (`table-*.js`). `ORDER` lists them |
| `js/rules.js` | ~12,200 | Built from `src/rules/`: 81 rule engines, the shared negamax search, Monte Carlo searches (Go, Hex), card and tile AIs. UMD: `module.exports` in Node, `window.LibrariumRules` in the browser and in the Scribe's worker |
| `js/archives.js` | ~12,300 | Built from `src/hall/`: the three.js hall, 100 exhibit builders, the `STOPS` list, 81 table presenters, the turn loop, online play, navigation, sound, storage |
| `tests/rules.test.mjs` | ~3,300 | Rule tests, simulated games, AI timing checks |
| `tests/plugin-render.test.php` | | Renders the shortcode with stubbed WordPress functions |
| `server/` | ~1,000 | The online game server, a Cloudflare Worker: `worker.mjs` (routes), `room.mjs` (a room's seats and sockets), `referee.mjs` (the game, and what each seat is sent), `seal.mjs` (sealed saves). See [Online play](online.md) |
| `wordpress/` | | Plugin PHP, Elementor widget, `readme.txt` |
| `tools/` | | The artifact and plugin builders |
| `embed-demo.html` | | A stand-in WordPress page that embeds the Archives at 70vh |

## Inside `js/archives.js`

```mermaid
flowchart LR
    subgraph scene["Scene"]
        hallgeo["Hall geometry<br/>floor, shelves, arches, light pool"]
        builders["Exhibit builders<br/>buildSenet … buildJanggi"]
        layout["layoutHall()<br/>places STOPS along the hall"]
    end
    subgraph content["Content"]
        stops["STOPS[]<br/>placards: title, date, status, body, facts, build, game"]
        games["GAMES{}<br/>id → rule engine"]
        pres["PRES{}<br/>id → presenter"]
    end
    subgraph runtime["Runtime"]
        nav["Navigation<br/>goStop · rail · index · joystick"]
        loop["Turn loop<br/>startGame · beginTurn · offer · choose · aiTurn · finish"]
        sfx["sfx<br/>Web Audio synth"]
        store["store<br/>visited · level · record · rulesSeen · variants"]
    end
    stops --> layout --> builders
    stops -- "game: id" --> games
    games --- pres
    nav --> stops
    nav -- "Play" --> loop
    loop --> games
    loop --> pres
    loop --> sfx
    loop --> store
```

- **`STOPS`** is the single list of exhibits, in walking order. A stop has `id`, `wing`, `title`, `date`, `eyebrow`, `status`, `body` (paragraphs), `facts`, `build` and, if playable, `game`. Wing intros (`wing2` … `wing6`), the entrance (`hall`) and the closing lectern (`next`) are stops too.
- **`GAMES`** maps a game id to its rule engine from `js/rules.js`. **`PRES`** maps the same id to its presenter, which owns the 3D pieces and animation for that table.
- **`layoutHall()`** computes each stop's position from the order of `STOPS`, so adding an exhibit never means moving the others by hand.

### Start-up

Every plinth goes up at once: they are plain blocks, and the walk, the camera, the lights and the rail all need them. What stands on them is built near the visitor first. The wing they start in is built before the loader lifts, and the rest follows a slice of a frame at a time while the hall is already moving. Going to an exhibit, or sitting at its table, builds it at once if it is not ready. In the software-rendered test browser this halved the time to the first view, from about 20 seconds to about 10.

### The Scribe's worker

Search games plan in a Web Worker so the hall keeps moving while the Scribe thinks. The worker is started from a Blob holding the very same `rules.js` (its text when it is written into the page, as in the single-file build; an `importScripts` of its address otherwise). Each turn it is sent the engine's plain state (`packState`), the player and the level. It returns the plan as plain moves, which the page plays. Hints go the same way, at Sharp. If a worker cannot start or does not answer within 20 seconds, the Scribe thinks on the page as before. Dice tables plan in an instant and stay on the page.

### Drawing the hall quickly

Every visible mesh costs a draw call, and before 0.37.0 the entrance alone asked for about 1,300 of them a frame. The hall now follows the [threejs-performance](https://github.com/CloudAI-X/threejs-skills) skill's rules, adapted to three.js r128:

```mermaid
flowchart LR
    build["An exhibit is built"] --> merge["mergeExhibit<br/>static meshes with the same look<br/>become one mesh"]
    shell["The hall's shelves, sconces<br/>and frames"] --> mergeHall["mergeStatic<br/>one mesh per look<br/>per 12 m of hall"]
    merge --> frame
    mergeHall --> frame
    frame["Each frame"] --> cull["cullFar<br/>exhibits 46 m away or more<br/>are hidden"]
    cull --> fog["The camera stops at 60 m,<br/>where the fog is total"]
    fog --> res["adaptRes<br/>pixel ratio follows<br/>the frame time"]
    res --> draw["renderer.render"]
```

- **Drawing only when it is needed** (`src/hall/10b-pace.js`). The largest saving, above all for a phone's battery. The hall is always in one of three states:

  | State | When | Draws a second |
  | --- | --- | --- |
  | moving | a touch or key in the last 1.2 seconds, walking, any tween, the camera or the lamp changing | every refresh (every other one on a touch screen above 90 Hz) |
  | looking | standing still, with only the candles and dust moving | 15 on a touch screen, 30 elsewhere |
  | resting | a touch screen untouched for 20 seconds, a panel over the whole hall, or reduced motion with nothing moving | 2, with the candles and dust held |

  `tween()` calls `wake()`, so moves by the Scribe or a friend online start at once. Code that changes the picture without a tween is seen at the next draw, half a second later at most; call `wake()` if that is too slow. Embedded in a page and scrolled out of sight, the hall is not drawn at all. At rest on a touch screen the sound effects' audio channel closes too. Add `?speed` to the address to see the state, the draws a second and their cost.
- **Merging static geometry** (`src/hall/04b-merge.js`). After an exhibit is built, every mesh nothing can reach again is baked into one mesh per material look, placed by its matrix. Left alone: anything the build keeps a handle on in `group.userData` (pits, pegs, the board), cards (the Pack switch repaints their faces), meshes with `userData` of their own, transparent meshes, and meshes with several materials. The display set, hidden while a game is played, is merged separately and the display list is rewritten to match. Merged meshes get `matrixAutoUpdate = false` and their own copy of the material, so a piece that glows when it can be picked never lights up a merged wall. The hall's own furniture is merged the same way, in 12 m stretches so frustum culling still works.
- **Hiding far exhibits** (`cullFar` in `26-loop.js`). Five times a second, every exhibit 46 m or more along the hall from the camera (38 m on a touch screen) is hidden, except the table being played. By then the fog has hidden all but 2 per cent of it (8 at 38 m). A hidden exhibit's objects, about three quarters of the scene, are left out of the matrix update as well; `buildExhibit` lifts that first, since an exhibit is often built while it is out of sight.
- **A shorter camera** (`02-renderer.js`). The far plane is 60 m, where the fog is total.
- **Fill rate** (`adaptRes`). The pixel ratio starts at the device's (at most 2) and steps down by 0.15 when frames average more than 22 ms, to no lower than 0.75; it steps back up after six seconds at full speed, though never again to a ratio that was too slow.
- **No work the GPU can do.** The dust drifts in its vertex shader instead of being moved point by point on the CPU, and the walk reuses its vectors instead of making new ones each frame.
- **Narrow picking.** Clicks are tested only against the hit boxes of the exhibits and the pieces that can move, never the whole scene. The hit boxes' material is invisible, so they cost no draw calls.

Measured with `node tools/profile-hall.mjs` in the software-rendered test browser:

Draw calls per frame, with every exhibit built:

| Where | 0.36.0 | Culling only (`?nomerge`) | 0.37.0 |
| --- | ---: | ---: | ---: |
| The entrance | 1,319 | 1,008 | 424 |
| Wing II | 751 | 428 | 215 |
| Wing IV | 1,838 | 693 | 453 |
| Wing VI | 969 | 597 | 314 |
| The last exhibit | 52 | 51 | 24 |
| Seated at Go | 285 | 203 | 178 |
| Seated at Mahjong | 388 | 387 | 338 |

Merging takes 2,607 of the 3,179 static meshes it finds, so the scene holds about 2,000 meshes instead of 4,700, and by the end of the walk the GPU holds about 400 geometries instead of 1,600. Loading takes about a second longer in the test browser, about 8 seconds instead of 7, for the merging. The render times the tool prints are for software rendering, where a frame now and then waits seconds on the GPU queue; read them as a rough guide.

Add `?nomerge` to the address to turn merging off and compare.

## Online play

Online, the turn loop below runs on the server instead of the page. `server/referee.mjs` is the same loop without its waits and animations, for two to eight people; at any table with more seats than people, the Scribe plays the seats nobody takes, on the server. Each player is sent the game as their seat may see it, with every card or tile they may not see sent as a back. The page (`23b-online.js`) sends the player's throw or chosen move, and plays each move the server reports with the table's own presenter, from the server's state before it to the server's state after it. `choose()` and `humanThrow()` hand over to the online module when `play.online` is set, and `startGame()` lays the table out from the server's game. See [Online play](online.md).

## A turn at the table

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant L as Turn loop
    participant P as Presenter
    participant G as Rule engine
    V->>L: Play (startGame)
    L->>G: players, seats, people set, then init()
    L->>P: setup(exhibit)
    L->>L: flyToPlay, then beginTurn(first)
    loop until result() or done()
        alt a person's turn at this screen: you, or a friend passing the device
            opt a card table with friends here
                L-->>V: hand-off screen, then that seat's hand face up (handOff)
            end
            L->>G: legal(seat) (or roll, then legal(seat, value, roll))
            L->>P: meshesFor(m), ringFor(m) for each move
            P-->>V: glowing pieces and rings, or choice buttons
            V->>L: click piece, then ring (or a button)
            L->>P: play(m)
            P->>G: apply(m)
            G-->>P: { note, caps, followUp?, thenThrow? }
            P-->>L: animated result
            opt followUp
                L-->>V: offer the follow-up choices (same player)
            end
        else the Scribe's turn, in any seat nobody plays
            L->>G: aiPlan(seat) in the Scribe's worker, on a copy of the state (on the page after a throw)
            G-->>L: plan: one or more steps
            loop each step
                L->>P: play(step)
            end
        else online, anyone else's turn (a person, or the Scribe on the server)
            L-->>V: waiting (phase remote)
            loop each event from the server
                L->>G: the server's state before the move
                L->>P: play(m), then check against the state after it
            end
        end
    end
    L-->>V: finish(): result, record saved (not online, nor with a friend)
```

## Table phases

`play.phase` drives what the visitor can do at any moment. Online, the page never asks the Scribe: every turn but its own is `remote`, and its own move waits as `sent` until the server's events come back.

```mermaid
stateDiagram-v2
    [*] --> idle: startGame
    idle --> throw: a person's turn here (dice game)
    idle --> choose: a person's turn here
    idle --> ai: Scribe's turn
    idle --> handoff: a friend's turn at a card table here
    handoff --> choose: show my hand
    idle --> remote: online, someone else's turn
    remote --> choose: online, your turn
    remote --> throw: online, your turn (dice game)
    choose --> sent: online, your move goes to the server
    throw --> sent: online, your throw
    sent --> remote: the server's events played out
    remote --> over: result
    throw --> rolling: Throw
    rolling --> choose: legal moves
    rolling --> ai: no move, turn passes
    choose --> anim: piece and ring chosen
    anim --> choose: followUp
    anim --> throw: extra throw, or thenThrow
    anim --> ai: turn over
    ai --> choose: a person's turn here
    ai --> throw: a person's turn here (dice game)
    ai --> skip: skipTurn()
    skip --> ai
    skip --> choose
    anim --> handoff: turn over, to a friend here
    anim --> over: result
    over --> replay: Replay
    replay --> over: back to the end
    ai --> over: result
    over --> [*]: Leave the table
```

`play.token` is bumped whenever a game starts or is left, so any animation or Scribe move still in flight checks the token and quietly stops.

## Conventions

| Convention | Rule |
| --- | --- |
| Players | `0` is the visitor, `1` the Scribe, or a friend at the same screen in pass-and-play (`HOTSEAT` lists the eligible games; the turn loop then offers `legal(1)` instead of asking `aiPlan`, and Scribe lines read as the friend's). The tables for three or four (Mahjong, Chaturaji, Four Seasons chess, Bridge and the rest) seat 0 the visitor; with no friend seated, `1` stands for whichever Scribe is at play. At the tables where the number of players is chosen (an engine with `maxPlayers`, or a card table with `seatCounts`: from Faro's one punter to Pope Joan's eight), Options has a **Players** row and, beyond two, a **Seats** row giving each seat to the Scribe or to a friend at the screen (`store.players`), as do the tables for three or four (`PASS_FOUR`, `HIDDEN_SEATS`). The turn loop then works by real seat (`play.seats`, `personAt(pl)`, the engine's `nextSeat`), offers a friend's seat its own moves (behind a hand-off screen where hands are hidden), and plays each Scribe seat with `aiPlan(pl)` |
| Board rows | Row 0 is nearest the visitor; world `+z` points toward the visitor |
| Moves | Plain objects. `label` makes a move a button instead of a piece-and-ring choice |
| Notes | `apply()` returns `note` text in the visitor's voice ("You capture…", "The Scribe…") |
| Randomness | Only in `roll()`, deals and the Scribe's choices; `snapshot()`/`restore()` must make planning side-effect free |
| Ids | Every DOM id is prefixed `lm-`; the plugin never renders two copies on one page |

## Visitor progress

Stored in the visitor's browser only, under `librarium.archives.v1`. If storage is blocked, everything still works for that visit.

```mermaid
erDiagram
    STORE ||--o{ VISITED : "visited[exhibit id]"
    STORE ||--o{ RECORD : "record[game id]"
    STORE ||--o{ RULES_SEEN : "rulesSeen[game id]"
    STORE ||--o{ VARIANT : "variants[game id]"
    STORE {
        string level "gentle, fair or sharp"
        bool sound "false when muted"
        bool music "false when the soundtrack is off"
        object musicNext "the next piece in each place"
    }
    STORE ||--o{ OPPONENT : "opponent[game id]"
    STORE ||--o{ SAVE : "saves[game id]"
    OPPONENT {
        string who "scribe or friend"
    }
    SAVE {
        int v "save format version"
        string variant "the variant it was played on"
        object state "the engine's own data fields"
    }
    RECORD {
        int wins "record[id][0]"
        int losses "record[id][1]"
        int draws "record[id][2]"
    }
    VISITED {
        bool seen "a green dot on the rail"
    }
    RULES_SEEN {
        bool shown "the rules panel opens by itself only once"
    }
    VARIANT {
        string id "for example 9 for Hex on 9 × 9"
    }
```

## Sound

Every sound effect is synthesised on the spot with the Web Audio API (the `sfx` module): sticks, dice, pieces, stones, cards, and a low room tone with the odd candle crackle. There are no files for these. Nothing plays until the visitor's first click, tap or key, the speaker button mutes the effects and is remembered, and sound pauses while the tab is hidden.

The soundtrack is the one set of audio files: thirty-nine pieces in `music/`, streamed by the `music` module (`19b-music.js`), with its own button and a panel to pick, skip and seek. The entrance hall's music fades in at the first click, then each place's two pieces in turn, crossfading as the visitor walks between wings and dropping while they sit at a table. The credits (`19c-credits.js`) roll over the hall with the main theme. See [The soundtrack](soundtrack.md).
