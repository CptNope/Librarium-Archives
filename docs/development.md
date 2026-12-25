# Development

## Quick start

The site needs no build to run: serve the folder with any static server and open the printed address. The code is written in `src/` and joined into the two files in `js/` that the page loads. After editing anything in `src/`, run `npm run build:js`. Do not edit `js/` by hand: CI checks that it matches `src/`.

```bash
npx serve .                 # or: python3 -m http.server
npm run build:js            # joins src/rules and src/hall into js/rules.js and js/archives.js
npm test                    # rule tests and simulated games (Node 18+)
npm run build:artifact      # writes dist/artifact.html (everything inlined)
npm run build:wp            # writes dist/librarium-archives.zip
npm run test:plugin         # builds the plugin, then runs the PHP render and sanitise tests (needs php and zip)
npm run test:e2e            # browser tests (needs Playwright and Chromium, see Testing)
npm run build:blueprints    # the hall's blueprints, docs/blueprints/*.svg (Python 3 too; see docs/drawings.md)
npm run build:models        # the hall as glTF for Blender, dist/models/*.glb (Playwright and Chromium)
```

Local plugin builds load three.js from cdnjs unless `vendor/three.min.js` exists; CI downloads it and bundles it.

## Project layout

```text
index.html                    Page markup, fonts, script order
css/archives.css              All styles (brand: Almendra SC, Amethysta, Montserrat; logo gold #F6A01A)
src/rules/                    The rule engines, one file per game, plus 00-core.js (levels, search,
                              Ur and Senet) and zz-api.js (saved state, the export); ORDER lists them
src/hall/                     The hall in parts: 00-head … 27-boot for the systems, build-*.js for the
                              exhibits' models, table-*.js for each table's presenter; ORDER lists them
js/rules.js                   Built from src/rules: 81 rule engines and the Scribe (runs in Node too)
js/archives.js                Built from src/hall: the three.js hall, its tables and systems
tests/rules.test.mjs          Rule tests, simulated games and AI timing checks
tests/e2e/hall.e2e.mjs        Browser tests (Playwright)
tests/online.test.mjs         The online referee: every online table played out in Node (part of npm test)
tests/players.test.mjs        Every table where the number of players is chosen, at every size (part of npm test)
tests/online-run.mjs          npm run test:online: a local online server, two or more WebSocket players, and (--e2e) the hall, in shards with --shard=1/4
server/                       The online game server: a Cloudflare Worker and its rooms (docs/online.md)
tools/build-js.mjs            Joins src/ into js/ (--check fails if js/ is out of date)
tests/plugin-render.test.php  Renders the shortcode with stubbed WordPress functions
tools/build-artifact.mjs      Inlines everything into dist/artifact.html
tools/build-wp.mjs            Builds the WordPress plugin into dist/librarium-archives.zip
tools/build-pnp.mjs           Print and play: a PDF per playable table, Letter and A4, into dist/print/ (tools/pnp/ holds the games)
tools/encode-music.mjs        Re-encodes the soundtrack's masters into music/ (needs ffmpeg)
tools/layout/                 The hall's layout as data, its blueprints (docs/blueprints/) and its glTF export (docs/drawings.md)
music/                        The soundtrack: 14 MP3 files (docs/soundtrack.md)
wordpress/                    Plugin PHP, Elementor widget and readme.txt
embed-demo.html               A stand-in WordPress page that embeds the Archives
docs/                         This documentation
```

## Debug mode

Add `?debug` to the address to expose the live state as `window.__archives`. Debug mode also keeps the scene ticking when the browser pauses animation frames in a hidden tab, so headless tests can drive it.

| Member | What it is |
| --- | --- |
| `play` | The live table: `game`, `P` (presenter), `phase`, `moves`, `token`, `roll` |
| `GAMES`, `PRES`, `STOPS` | The engine and presenter maps, and the exhibit list |
| `jump(id)` | Put the camera at an exhibit straight away, without the glide |
| `goStop(i)` | Travel to the exhibit at index `i` |
| `startGame(stop)`, `leaveGame()` | Sit down at a table, or leave it |
| `choose(move)` | Make one of `play.moves`, as if clicked |
| `humanThrow()` | Throw the dice, as if the button were pressed |
| `snap()` | Render one frame and return a small JPEG of the 3D view |
| `cam`, `camera`, `view`, `joy` | Camera and input state |
| `renderer`, `scene` | The three.js renderer and scene, for `renderer.info` and the like |
| `mergeStats` | How many static meshes were found and how many were merged away |
| `RES` | The adaptive resolution: the pixel ratio now, its ceiling and floor, and the frame-time average |
| `bootTimes` | How long the first wing and all the exhibits took to build |

Two more switches help when measuring. `?nomerge` leaves every mesh as built, and `?fixedres` keeps the pixel ratio where it starts.

### Profiling

```bash
node tools/profile-hall.mjs                  # draw calls, triangles, meshes, textures, render time and heap at seven places
node tools/profile-hall.mjs --nomerge        # the same without merging, to compare
node tools/profile-hall.mjs --json=out.json  # also save the numbers
```

It runs Playwright's Chromium with SwiftShader, so render times are those of software rendering, and they jump about when the GPU queue backs up. Compare runs on one machine, and trust the draw calls and triangles over the milliseconds. A browser test checks that Wing IV and Wing VI stay under 800 draw calls.

```js
const A = window.__archives;
A.jump('hex');
A.startGame(A.STOPS.find(s => s.id === 'hex'));
// later, on the visitor's turn:
A.choose(A.play.moves[0]);
```

## Testing

```mermaid
flowchart TB
    subgraph unit["npm test · node --test"]
        r["Rule tests<br/>setups, every unusual rule,<br/>perft for chess"]
        s["Simulated games<br/>every game ends,<br/>pieces and cards are conserved"]
        t["Timing<br/>each level answers<br/>within its budget"]
        pl["Players<br/>every table at every size<br/>it can seat"]
        on["The online referee<br/>every online table played out;<br/>no seat sees a hidden card"]
    end
    subgraph php["npm run test:plugin"]
        p1["PHP lint"]
        p2["render: markup, one per page"]
        p3["sanitise: hostile attributes cleaned"]
    end
    subgraph browser["npm run test:e2e · Playwright"]
        b1["the hall loads; the passport;<br/>print-and-play links; draw calls"]
        b2["chess: worker, Undo, moves, resume"]
        b3["dots: play out, replay"]
        b4["friends at this screen: Ur, Snakes for four,<br/>Chinese checkers, Gin's hand-off, Chaturaji"]
        b6["card tables: Scopa's packs, Patience, Cassino's<br/>buttons, Faro's layout, Bridge's bidding"]
        b7["bao's guide; the soundtrack and credits"]
        b5["the single-file build; offline"]
    end
    subgraph onlinetests["npm run test:online · a local server"]
        o1["WebSocket players: rooms, seats,<br/>the Augur's Desk, saved games"]
        o2["--e2e: the hall against a WebSocket player,<br/>at every kind of online table"]
    end
    unit --> php --> browser
    unit --> onlinetests
```

- **Rule tests** pin down each game's setup and every rule that is easy to get wrong: Tablut's king capture beside the throne, Janggi's cannon screens, cribbage's 29 hand, the Landlord's Game's jail. Chess is checked by perft: 20, 400 and 8,902 positions from the start, and 48 and 2,039 from the Kiwipete position.
- **Simulated games** play every level against every other with random or AI moves, and check that games always end and that nothing is lost (64 seeds in Bao, 28 dominoes, every card in cribbage).
- **Strength** is measured outside the test suite with small scripts that play level against level with seats swapped; the results are in [the Scribe](scribe.md#measured-strength).

### Browser tests

`tests/e2e/hall.e2e.mjs` runs the page in a headless, software-rendered Chromium. It opens the page with `?debug`, jumps to tables, plays through `window.__archives`, and checks the things that span every table:
- The hall loads and the passport has a stamp for every exhibit. A playable placard links to its print-and-play PDFs. The hall draws in few calls: static meshes are merged and far exhibits culled.
- At chess, the Scribe answers from its worker. Undo takes back a turn and trims the move list. A game you leave is resumed.
- Dots and Boxes is played to the end, then replayed, with the board matching each step.
- Friends at this screen: Ur, each player throwing for themselves; Snakes and Ladders for four, with a Scribe and a friend; Chinese checkers for three; Gin's hand-off screen, each hand shown only to its player; a friend taking Chaturaji's black army.
- The card tables: the Pack switch at Scopa, Patience's take-back, Cassino's choice of plays, a check on Faro's layout, Bridge's bidding.
- Bao opens a first game with the guide. The soundtrack starts at the first click, follows the wings, and the credits roll.
- The single-file build loads, and its Scribe thinks in a worker too. The published site works offline once loaded.

Any page error fails the run. Screenshots go to `test-results/`, which CI keeps.

To run it locally: `npm install --no-save playwright@1.63.0 && npx playwright install chromium`, then `npm run test:e2e`. It uses `vendor/three.min.js` when present, so it needs no network. Software rendering is slow: the run takes ten to twenty minutes, and a screenshot alone can take a few.

For one-off checks (a new table's first turns, a screenshot of a layout), write a small script in the same way: `?debug`, `jump`, `startGame`, `choose`.

### Layout audit

`node tools/audit-layout.mjs [out-dir] [--shots] [--only=phone-se,ipad-land]` opens the hall at 16 common screen sizes, from a 320 px phone to a 1920 px desktop, in portrait and landscape. At each size it steps through the hall, a placard, the index, the passport, and several tables with their rules, moves, Options sheet, guide and end card. In each of these states it measures:

| Check | What it catches |
| --- | --- |
| offscreen | a control not wholly inside the window |
| covered | a control with something else on top of it, so a tap lands elsewhere |
| overlap | two panels on top of each other |
| noexit | an open panel with no visible, tappable way to close it |
| small | a control under 24 × 24 px |
| overflow | a panel taller than the window that cannot scroll, or text cut off sideways |

It writes `report.md` and `report.json`, plus screenshots with `--shots`. It slows the 3D loop to two frames a second, which leaves the layout unchanged. A run takes about two hours in the software renderer, so it isn't part of CI. Run it after any change to the stylesheet or to the HUD markup.

Its measurements drive the layout rules in the stylesheet:

- `layoutHud()` measures the play screen's bars and the bottom bar into `--hud-top`, `--hud-bot` and `--rail-h`. Panels are fitted between them.
- `lm-compact` (a window 720 px wide or less, or 500 px tall or less) folds the play screen's secondary controls into the Options sheet.

## Print and play

`node tools/build-pnp.mjs` writes a PDF for every playable table into `dist/print/`, on US Letter and on A4 (`<exhibit>-letter.pdf`, `<exhibit>-a4.pdf`). `node tools/build-pnp.mjs ur hearts` builds only those. Each placard's Print and play link points to them under `print/` beside the site, and so does each game page.

Building them all takes about half an hour, so they have their own workflow, `print.yml`. It builds them, zips them, and publishes the zip on the GitHub Release named **print-and-play**, replacing the one before. Then it starts the Pages deploy, which downloads the zip and serves the PDFs under `print/`. Every other deploy downloads the same zip, so it takes a minute or two instead of forty.

`print.yml` runs when the print tools change (`tools/pnp/`, `tools/build-pnp.mjs`, `tools/fetch-fonts.mjs`, `src/hall/26b-print-art.js`), every Monday, and by hand. After a change to how a table's cards, tiles or pieces are drawn, run it from the Actions tab (**Print-and-play PDFs › Run workflow**) so that the PDFs match the hall. Until the release first exists, the Pages deploy builds the PDFs itself, as it used to.

- **The games:** `tools/pnp/games*.mjs` give each game its rules, written for a real table, and what to print. The files are split by kind: boards of squares, points and lines, races and tracks, and cards. Where an engine's own start position helps, it is printed on the board in pale signs.
- **The pages:** `tools/pnp/sheet.mjs` lays them out: the rules page, the board, the sheets of pieces, and the card sheets with a sheet of backs.
- **The drawing:** `tools/pnp/boards.mjs` and `tools/pnp/draw.mjs` draw the boards and pieces in SVG, in millimetres.
- **The art:** the cards, tiles and Ur's squares are the hall's own art. The tool opens the hall in Chromium with `?debug` and asks for each face at print size: `window.__archives.art(kind, args, scale)`, from `src/hall/26b-print-art.js`, draws it with `TEX_SCALE` raised.
- **What the build needs:**
  - Playwright and Chromium;
  - `vendor/three.min.js`;
  - the bundled typefaces (`node tools/fetch-fonts.mjs`), or the PDFs fall back to Georgia and DejaVu;
  - Noto CJK for the Chinese, Japanese and Korean pieces.

## The game pages

`docs/games/` holds a page for every exhibit and an index. They are written by `npm run build:docs` (`tools/build-docs.mjs`) from:

- the placards (`src/hall/09-exhibit-data.js`),
- the rule engines (`js/rules.js`: rules, source, options, seats),
- the hall's feature lists (pass-and-play, Undo, Hint, saved games, the Pack switch),
- the per-game rows of `docs/exhibits.md`, `docs/scribe.md` and `docs/fact-check.md`.

The families, the other names a game goes by in those guides, and the hand-drawn turn diagrams for games whose turns are not a plain dice race or a plain move are in `tools/docs-data.mjs`.

```mermaid
flowchart LR
    X["src/hall/09-exhibit-data.js"] --> B["tools/build-docs.mjs"]
    J["js/rules.js"] --> B
    H["src/hall/*.js<br/>feature lists"] --> B
    D["docs/exhibits.md<br/>docs/scribe.md<br/>docs/fact-check.md"] --> B
    T["tools/docs-data.mjs<br/>families, turn diagrams"] --> B
    B --> G["docs/games/*.md"]
```

Don't edit the pages by hand. Change the source, then run `npm run build:docs`. CI runs `node tools/build-docs.mjs --check` and fails if a page is out of date, as it does for `js/`. A new game needs a family in `docs-data.mjs`, and the build fails until it has one.

## CI and deployment

```mermaid
flowchart LR
    push(["push or pull request"]) --> ci
    subgraph ci["ci.yml"]
        direction TB
        t1["Syntax check<br/>rules.js, archives.js"] --> t2["npm test"] --> t3["build:artifact"]
        e1["fetch three.js r128"] --> e2["build:artifact"] --> e3["Playwright + Chromium"] --> e4["npm run test:e2e<br/>in four shards"] --> e5[["upload<br/>browser-screenshots-1 to 4"]]
        p1["fetch three.js r128"] --> p2["build:wp"] --> p3["PHP lint"] --> p4["render and sanitise tests"] --> p5["three.js bundled?"] --> p6[["upload<br/>librarium-archives-plugin"]]
    end
    main(["push to main"]) --> pages
    subgraph pages["pages.yml"]
        direction TB
        d1["download print-and-play.zip<br/>from the release"] --> d2["collect the site<br/>index.html, embed-demo.html, css, js, print/"] --> d3[["deploy to GitHub Pages"]]
    end
    tools(["print tools change, Mondays, or by hand"]) --> print
    subgraph print["print.yml"]
        direction TB
        r1["Playwright + Chromium<br/>fonts, Noto CJK"] --> r2["build-pnp: every table,<br/>Letter and A4"] --> r3[["print-and-play.zip<br/>on the release"]]
    end
    r3 --> d1
```

- **GitHub Pages** deploys `main` on every push. It doesn't run the tests itself: CI runs them on the same push. In the repository's **Settings › Pages**, set **Source** to **GitHub Actions** once.
- **Two deploys on every push.** While the repository's Pages setting is "Deploy from a branch", GitHub puts up its own plain copy of the repository as well, which has no `print/`. `pages.yml` waits for that copy to finish, so ours is the one that stays. Setting Pages to "GitHub Actions" stops the other one.
- **Print-and-play PDFs** (`print.yml`) builds the PDFs and publishes them on the **print-and-play** release, then deploys the site again with them. See [Print and play](#print-and-play).
- **CI** runs on every push and pull request. It uploads the plugin zip as the `librarium-archives-plugin` artifact and the browser tests' screenshots as `browser-screenshots-1` to `-4`: the browser tests are split over four jobs (`E2E_SHARD=2/4`), so each test has to stand by itself.
- **Online server** (`online.yml`) runs when the server, the rules or the online tests change: a local server and players as WebSockets (`npm run test:online`), in a few minutes.
- **Online in the browser** (`online-browser.yml`) runs the hall in Chromium against a local server (`npm run test:online -- --e2e-only`). The tests are split across four jobs that run side by side, each taking every fourth test (`--shard=2/4`, which sets `E2E_SHARD`). It runs when the online page (`src/hall/23b-online.js`), the server or these tests change, every night on `main`, and by hand from the Actions tab. A change to a table's own drawing can still break online play, and the nightly run is what catches it.

## Workflow

```mermaid
gitGraph
    commit id: "main"
    branch feature
    checkout feature
    commit id: "engine and tests"
    commit id: "board, presenter, placard"
    commit id: "docs and changelog"
    checkout main
    merge feature id: "PR merged"
    commit id: "Pages deploys"
```

Each batch of work goes on its own branch and arrives as a pull request with the checks listed in its description. Versions follow the changelog: a minor version for new exhibits or features, a patch for fixes.

## Writing for the Archives

- Placards and rules are written for visitors: plain words, dates with era (BCE/CE), and honest about uncertainty ("Rules: reconstructed", "Accounts differ").
- Never invent rules for a game whose rules are lost; put it on display and say why.
- Notes from `apply()` speak to the visitor ("You capture…", "The Scribe…").
- New exhibits draw their own boards and pieces: no copied artwork, logos or trademarked designs.
