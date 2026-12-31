# WordPress plugin

The Archives ship as a WordPress plugin for librarium.games, with a shortcode and an Elementor widget. The plugin's version follows `package.json`: `tools/build-wp.mjs` writes it into the plugin header, the version constant and the readme's stable tag.

## Install

1. Open the latest successful **CI** run on GitHub (Actions tab) and download the `librarium-archives-plugin` artifact.
2. Unzip it to get `librarium-archives.zip`, and upload that under **Plugins › Add New › Upload Plugin**.
3. Activate it, then add the Archives to a page with the shortcode or the **Librarium Archives** widget in Elementor.

```text
[librarium_archives]
[librarium_archives height="720px" start="tables" shop_url="https://librarium.games/"]
```

| Attribute | What it does | Accepted values | Default |
| --- | --- | --- | --- |
| `height` | Height of the Archives box | a number with `px`, `vh`, `svh`, `dvh`, `em`, `rem` or `%` | `80vh` |
| `start` | Exhibit to open on | any [exhibit id](#exhibit-ids) | the entrance |
| `shop_url` | Where the "Visit Librarium Games" button at the end of the hall points | an `http` or `https` URL | `https://librarium.games/` |
| `online` | The address of a Librarium Online server, so visitors can play a friend on another device ([Online play](online.md)) | an `https` URL (or `http` for a local test) | empty: no online play |

The Elementor widget offers the same four settings: a height slider, a dropdown of exhibits, and two link fields.

## How a page loads it

```mermaid
sequenceDiagram
    autonumber
    participant WP as WordPress
    participant PL as Plugin
    participant B as Browser
    WP->>PL: wp_enqueue_scripts (priority 5)
    PL->>PL: register fonts, archives.css, three.js, rules.js, archives.js
    WP->>PL: wp_enqueue_scripts (priority 20)
    alt the post's content has [librarium_archives]
        PL->>WP: enqueue now, so the stylesheet goes in the head
    end
    WP->>PL: render the shortcode or widget
    alt already rendered on this page
        PL-->>WP: nothing for visitors, a notice for editors
    else first copy
        PL->>PL: sanitise height, start and shop_url
        PL->>WP: enqueue (footer, if not done yet)
        PL-->>WP: the Archives markup inside div.lm-embed
    end
    WP-->>B: page with the markup and assets
    B->>B: three.js, rules.js, then archives.js start the hall
```

## How it behaves on a page

| Behaviour | Detail |
| --- | --- |
| **Embedded, not full-page** | The Archives sit in their own box and scroll with the page. A full-screen button (top right) expands them where the browser allows |
| **Keyboard** | WASD and the arrow keys are taken only while the pointer is over the Archives or focus is inside them, so the page keeps scrolling normally |
| **Scoped styles** | Every rule is scoped under `#lm-app` and every id is prefixed `lm-`, so the theme and the Archives don't restyle each other. The phone layout responds to the box's width (a container query), not the window's |
| **Assets only where needed** | Loaded on pages whose content holds the shortcode (in the head), or when the widget or shortcode renders (in the footer) |
| **Self-contained** | three.js r128 is bundled in the plugin; nothing loads from a CDN except Google Fonts |
| **The soundtrack** | The music ships in the plugin's `assets/music/` (about 74 MB, most of the plugin's size: a host that limits uploads to 64 MB needs the limit raised, or the plugin's folder copied over by SFTP) and the markup points the hall at it with `data-music`. Nothing is fetched until the visitor's first click starts the entrance hall's music, and then only the piece playing, as it plays. Visitors pause, skip or pick pieces from its own panel ([The soundtrack](soundtrack.md)) |
| **One per page** | The markup uses fixed ids, so a second copy renders nothing for visitors and a notice for editors |
| **In the Elementor editor** | The widget shows a placeholder; the 3D hall runs on the live page |

`embed-demo.html` imitates a WordPress page with the Archives embedded at 70vh; it is published with the site at `/embed-demo.html`.

## Security

The plugin reads no request data: there is no `$_GET`, `$_POST` or `$_REQUEST`, no form handler, no AJAX or REST endpoint, and no options page. Because nothing is submitted, there is nothing that needs a nonce. Everything the plugin takes in comes from shortcode or widget attributes set by editors, and each one is checked on output.

```mermaid
flowchart LR
    h["height"] -->|"must match a number + unit,<br/>else 80vh"| out1["style --lm-height<br/>esc_attr()"]
    s["start"] -->|"sanitize_key(),<br/>must be a known exhibit id"| out2["data-start<br/>esc_attr()"]
    u["shop_url"] -->|"esc_url(), http/https only"| out3["data-shop<br/>esc_attr()"]
    o["online"] -->|"esc_url(), http/https only,<br/>no trailing slash"| out5["data-online<br/>esc_attr()"]
    n["the one-per-page notice"] -->|"only for users who can edit_posts"| out4["esc_html__()"]
```

The CI job lints every PHP file and runs `tests/plugin-render.test.php`, which renders the shortcode with stubbed WordPress functions and checks that hostile attribute values are cleaned. If the plugin ever gains a form, a setting or an AJAX call, each handler must verify a nonce and check the user's capability before WordPress.org submission.

## Exhibit ids

Every exhibit can be a `start` value. ▶ marks a playable table.

| Wing | Exhibits |
| --- | --- |
| I | *(blank: the entrance)* · `senet` ▶ · `mehen` ▶ · `basur` · `ur` ▶ · `dice` ▶ (Hazard) · `hounds` ▶ |
| II | `wing2` · `petteia` · `liubo` ▶ · `go` ▶ · `latrunculi` ▶ · `xii` ▶ · `patolli` ▶ · `morris` ▶ · `oware` ▶ · `alquerque` ▶ · `brandubh` ▶ · `hnefatafl` ▶ |
| III | `wing3` · `tables` ▶ · `chaturanga` ▶ · `shatranj` ▶ · `xiangqi` ▶ · `chaturaji` ▶ · `rithmo` ▶ · `lewis` ▶ (medieval chess) · `courier` ▶ · `fourseasons` ▶ · `cards` ▶ (Piquet) · `karnoffel` ▶ · `tarot` ▶ (tarocchi) |
| IV | `wing4` · `foxgeese` ▶ · `newqueen` ▶ (chess) · `draughts` ▶ · `primero` ▶ · `idraughts` ▶ (International draughts) · `pachisi` ▶ · `courtcards` · `goose` ▶ · `vingtun` ▶ (Vingt-et-un) · `ombre` ▶ · `cribbage` ▶ · `notforplay` · `faro` ▶ · `pegs` ▶ (Peg Solitaire) · `dominoes` ▶ · `scopa` ▶ · `briscola` ▶ · `tablut` ▶ · `popejoan` ▶ (Pope Joan) · `whist` ▶ · `nainjaune` ▶ (Nain Jaune) · `lotto` ▶ · `patience` ▶ · `cassino` ▶ · `roulette` ▶ · `hope` ▶ (the Game of Hope) · `durak` ▶ · `craps` ▶ · `skat` ▶ · `bellhammer` ▶ (Bell and Hammer) · `crown` ▶ (Crown and Anchor) · `oldmaid` ▶ (Old Maid) · `asalto` ▶ · `ecarte` ▶ (Écarté) · `snakes` ▶ · `bezique` ▶ · `baccarat` ▶ · `hares` ▶ (Hare and Hounds) · `ludo` ▶ · `mahjong` ▶ |
| V | `wing5` · `agon` ▶ · `mansion` ▶ · `poker` ▶ · `euchre` ▶ · `conquian` ▶ · `lifegame` ▶ · `crokinole` ▶ · `pinochle` ▶ · `reversi` ▶ · `halma` ▶ · `hearts` ▶ · `dotsboxes` ▶ · `chinese` ▶ · `kriegspiel` ▶ · `landlord` ▶ · `touring` ▶ · `lattaque` ▶ (L'Attaque) · `gin` ▶ (Gin Rummy) · `belote` ▶ · `bridge` ▶ (Contract Bridge) · `salvo` ▶ · `eights` ▶ (Crazy Eights) · `spades` ▶ · `canasta` ▶ · `kalah` ▶ · `hex` ▶ · `pig` ▶ · `fourrow` ▶ (Four in a Row) · `shutbox` ▶ (Shut the Box) |
| VI | `wing6` · `mutorere` ▶ · `shogi` ▶ · `gomoku` ▶ · `sugoroku` ▶ · `koikoi` ▶ (Hanafuda) · `karuta` ▶ · `tiengow` ▶ (Tien Gow) · `ganjifa` ▶ · `madiao` ▶ (Ma Diao) · `sicbo` ▶ (Sic Bo) · `teenpatti` ▶ (Teen Patti) · `carrom` ▶ · `doudizhu` ▶ (Dou Dizhu) · `makruk` ▶ · `baghchal` ▶ · `sholo` ▶ (Sixteen Soldiers) · `jungle` ▶ · `zohnahl` ▶ (Zohn Ahl) · `puluc` ▶ · `dudo` ▶ · `truco` ▶ · `generala` ▶ (Liar's Dice) · `adugo` ▶ (jaguar and dogs) · `sungka` ▶ · `konane` ▶ · `surakarta` ▶ · `yut` ▶ · `janggi` ▶ · `fanorona` ▶ · `bao` ▶ · `morabaraba` ▶ · `dara` ▶ · `seega` ▶ · `tab` ▶ · `nard` ▶ · `toguz` ▶ (Toguz Korgool) · `dablot` ▶ · `sahkku` ▶ |
| VII | `wing7` · `tangram` ▶ · `icosian` ▶ (the Icosian Game) · `noughts` ▶ (Noughts and Crosses) · `fifteen` ▶ (the Fifteen Puzzle) · `hanoi` ▶ (the Tower of Hanoi) · `nim` ▶ · `kayles` ▶ · `bulls` ▶ (Bulls and Cows) · `sprouts` ▶ · `sim` ▶ |

The Tarot exhibit's table is the game `tarocchi`, and the New Queen's is `chess`.
