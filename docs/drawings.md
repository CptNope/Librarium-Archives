# Drawings and 3D models of the hall

The hall as built, for planning, presenting and modelling: a set of blueprints you can open and edit in Inkscape, and glTF models you can open in Blender. Both are made from the hall itself, so they match what visitors see: the blueprints from the hall's own layout (`layoutHall()` over the exhibit list), the models exported from the running hall.

## Blueprints

Ten sheets in [`docs/blueprints/`](blueprints/), each an SVG drawn at true size on an ARCH D sheet (36 × 24 in, landscape), in millimetres, white on blueprint blue. In Inkscape every sheet is split into named layers (walls, shelving, exhibits, overhead, dimensions, annotations, tables, title block) that can be hidden, locked or recoloured one at a time. One unit in the 3D hall is one metre; stations are metres from the entrance wall.

| Sheet | What it shows |
|---|---|
| [A-000](blueprints/librarium-A-000-cover-key-plan.svg) | Cover: the whole hall as a key plan at 1:500, the wing schedule, the sheet index, the hall's main dimensions, and a typical bay at 1:100 showing how stops are spaced |
| [A-100](blueprints/librarium-A-100-hall-l-lobby-plan.svg) | Hall L · The Lobby, floor plan at 1:50: the entrance wall to the arch into Wing I, with its four desks (the Augur's Desk, the Auracle, the Merchanary, the Cardinal) and a desk schedule |
| [A-101](blueprints/librarium-A-101-wing-i-plan.svg) | Wing I · The Dawn of Play, floor plan at 1:50, from the lobby's arch |
| [A-102](blueprints/librarium-A-102-wing-ii-plan.svg) | Wing II · Strategy Takes the Table, at 1:75 |
| [A-103](blueprints/librarium-A-103-wing-iii-plan.svg) | Wing III · Kings, Cards and Courts, at 1:75 |
| [A-104](blueprints/librarium-A-104-wing-iv-plan.svg) | Wing IV · Printed Boards and Parlour Tables, at 1:100 |
| [A-105](blueprints/librarium-A-105-wing-v-plan.svg) | Wing V · The Modern Board Game, at 1:100 |
| [A-106](blueprints/librarium-A-106-wing-vi-plan.svg) | Wing VI · Games of the World, at 1:100, with the lectern and the closed arch |
| [A-201](blueprints/librarium-A-201-sections-elevations.svg) | Section A-A across the hall (1:25), elevations of an arch between wings and of the closed arch (1:50), section D-D along the hall through an arch (1:50) |
| [A-501](blueprints/librarium-A-501-details.svg) | Details: the exhibit plinth, the Augur's Desk, the finale lectern and a wing banner |
| [A-107](blueprints/librarium-A-107-wing-vii-proposed.svg) | **Proposed:** Wing VII · Games of Reason, at 1:50, dashed and marked for discussion ([proposed exhibits](proposed-exhibits.md#wing-vii-games-of-reason-proposed)) |

Each wing plan shows the walls, the book shelving and its uprights, the runner, the ceiling beams, banners and arches (dashed, overhead), and every plinth with its brass plaque and a tag: **401** is Wing IV's first exhibit. The exhibit names stand beside the plinths, with a schedule of every exhibit (tag, name, date, origin, side, station, the table it opens) on the sheet. Long wings are drawn in rows that meet at match lines. The tables on the plinths vary by game and are drawn as a dashed outline.

## 3D models (glTF)

The models are kept as a download on the **[layout-models release](https://github.com/CptNope/Librarium-Archives/releases/tag/layout-models)**, not in the repository, as the print-and-play PDFs are: together they are about 180 MB.

| File | What it holds |
|---|---|
| `librarium-hall-complete.glb` | The whole hall, 676.5 m: every exhibit, the Games Desk and the lectern (about 90 MB) |
| `librarium-wing-i.glb` … `librarium-wing-vi.glb` | One wing each, cut half a metre past its arches (5–26 MB) |

In Blender, File › Import › glTF 2.0. Each file comes in as three groups: **Hall** (floor, walls, ceiling and beams, shelving, signs and banners), **Books** and the wing, in which every exhibit is an empty named by its tag and title, with its plinth, table and pieces beneath it (the exhibit's id, title, date and game are kept as custom properties). Units are metres, and Blender turns the hall's Y-up into its own Z-up as it imports. Materials import as ordinary editable ones; signs and banners are unlit, so they read as if lit from within. The hall's lights, its fog, the drifting dust and the candle glows are left out, so light the scene yourself. The books are plain boxes, one mesh per colour, with only the faces a visitor sees.

## Making them again

After exhibits are added or moved:

```sh
npm run build:blueprints      # docs/blueprints/*.svg, from the hall's layout (Node and Python 3, nothing to install)
node tools/fetch-fonts.mjs    # once, so the models' signs are lettered in the hall's typefaces
npm run build:models          # dist/models/*.glb (needs Playwright and its Chromium, as the e2e tests do)
```

Commit the new sheets, and replace the files on the release with `gh release upload layout-models dist/models/*.glb --clobber`. The scripts are in [`tools/layout/`](../tools/layout/): `layout-data.cjs` runs the hall's `layoutHall()` over its exhibit list and writes the layout as JSON, `blueprints.py` draws the sheets from it (the release and the revisions in the title block come from `package.json` and the changelog), and a proposed wing from `proposed-wing-*.json` when one is written up (the next wing only, laid out as `layoutHall()` would place it), and `export-models.mjs` loads the hall in a headless browser and exports it with three.js's GLTFExporter (`models-page.js` is the part that runs in the page).
