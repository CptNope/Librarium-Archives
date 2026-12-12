  /* ------------------------------------------------------------------ Salvo
   * The pencil-and-paper naval game sold as Salvo from 1931, the forerunner of Battleship. Each side has a 10 × 10
   * sea, rows A to J and columns 1 to 10; cell q = r * 10 + c. The fleet is nine ships: a battleship of 4 squares,
   * two cruisers of 3, four destroyers of 2 and two submarines of 1, laid straight along a row or a column and
   * never touching, not even at a corner.
   *
   * A fleet is kept as its 20 squares, ship by ship in SV_FLEET's order, each as a card: 1000 + 100 * owner + q.
   * Online a seat is sent the other fleet as backs (server/referee.mjs), except the squares it has hit: a hit names
   * the ship it struck, so a hit square is no secret. Shots are plain cells (0-99), and public. */
  const SV_FLEET = [['battleship', 4], ['cruiser', 3], ['cruiser', 3], ['destroyer', 2], ['destroyer', 2], ['destroyer', 2], ['destroyer', 2], ['submarine', 1], ['submarine', 1]];
  const SV_START = SV_FLEET.reduce((a, [, n]) => a.concat(a[a.length - 1] + n), [0]); // each ship's first index in a fleet
  const SV_ROWS = 'ABCDEFGHIJ';
  const svName = q => `${SV_ROWS[(q / 10) | 0]}${(q % 10) + 1}`;
  const svCard = (pl, q) => 1000 + 100 * pl + q;
  const svCell = id => (id >= 1000 ? id % 100 : -1);
  const svShip = i => { let k = 0; while (SV_START[k + 1] <= i) k++; return k; }; // which ship a fleet index belongs to
  const svNear = q => { const r = (q / 10) | 0, c = q % 10, out = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 10 && cc >= 0 && cc < 10) out.push(rr * 10 + cc); } return out; };
  // Every way to lay a ship of n squares: lists of cells.
  const SV_LINES = (() => { const out = {}; for (const n of [1, 2, 3, 4]) { out[n] = []; for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) { if (c + n <= 10) out[n].push(Array.from({ length: n }, (_, k) => r * 10 + c + k)); if (n > 1 && r + n <= 10) out[n].push(Array.from({ length: n }, (_, k) => (r + k) * 10 + c)); } } return out; })();
  const SALVO = {
    id: 'salvo', name: 'Salvo', dice: false, first: 0, FLEET: SV_FLEET, START: SV_START, ROWS: SV_ROWS, cellName: svName, cellOf: svCell, shipOf: svShip, handWord: 'fleet',
    toggles: [{ id: 'round', label: 'Finish the round', default: true }], finishRound: true,
    setToggle(id, on) { if (id === 'round') this.finishRound = !!on; },
    cardName: id => (id >= 1000 ? `ship's square ${svName(id % 100)}` : 'a ship\'s square'), // the online views treat each square of a fleet as a card
    rules: [
      'Each side has a sea of 10 × 10 squares, rows A to J and columns 1 to 10, and a fleet of nine ships: a battleship of 4 squares, two cruisers of 3, four destroyers of 2 and two submarines of 1. Ships lie straight along a row or a column, and never touch, not even at a corner.',
      'First set out your fleet: press Another arrangement until you like it, then Ready. The Scribe sets out its own in secret.',
      'Then take turns to fire a salvo: one shot for every ship you had afloat when the round began, so nine at first. You fire first in each round, then the Scribe. Fire each shot by choosing a square of the Scribe\'s sea, on the sheet across the table.',
      'Each shot is answered at once: a miss, or a hit, which names the ship struck. When every square of a ship has been hit, it is sunk.',
      'Sink the whole fleet to win. If you sink the last ship, the Scribe still fires the rest of the round: sink your last ship too and it is a draw. With Finish the round off (under Options), each salvo counts the ships afloat as it begins, and the first to sink the whole fleet wins at once.'
    ],
    source: 'Salvo as the paper pads of the 1930s and 1940s played it, after Wikipedia and the University of Waterloo\'s Elliott Avedon Museum, whose fleet of nine ships this is. That each shot is answered at once, and that a hit names its ship, are the hall\'s choices: some players told only how many shots of a salvo had hit.',
    init() {
      this.fleet = [this.arrange(0), this.arrange(1)];
      this.shots = [[], []]; this.wrecks = [[], []]; this.ready = [false, false];
      this.stage = 'setup'; this.toMove = 0; this.left = 0; this.salvos = 0; this.over = null; this.last = null; this.round = [9, 9]; this.sunkAll = -1;
    },
    // A fleet set out at random: each ship in turn on a line that touches no ship laid before it.
    arrange(pl) {
      for (;;) {
        const taken = new Set(), out = [];
        let ok = true;
        for (const [, n] of SV_FLEET) {
          const fits = SV_LINES[n].filter(l => l.every(q => !taken.has(q)));
          if (!fits.length) { ok = false; break; }
          const l = fits[(Math.random() * fits.length) | 0];
          l.forEach(q => { out.push(svCard(pl, q)); svNear(q).forEach(x => taken.add(x)); });
        }
        if (ok) return out;
      }
    },
    // Is this a fleet the rules allow: every ship straight and whole, and none touching another?
    fleetOk(pl, ids) {
      if (!Array.isArray(ids) || ids.length !== 20) return false;
      const cells = ids.map(svCell), ship = new Map();
      if (ids.some((id, i) => id !== svCard(pl, cells[i]))) return false;
      for (let k = 0; k < SV_FLEET.length; k++) {
        const c = cells.slice(SV_START[k], SV_START[k + 1]).sort((a, b) => a - b), n = c.length;
        const row = c.every(q => ((q / 10) | 0) === ((c[0] / 10) | 0)) && c.every((q, i) => q === c[0] + i);
        const col = c.every((q, i) => q === c[0] + 10 * i);
        if (!row && !col) return false;
        c.forEach(q => ship.set(q, k));
        if (n === 0) return false;
      }
      if (ship.size !== 20) return false;
      for (const [q, k] of ship) for (const x of svNear(q)) if (ship.has(x) && ship.get(x) !== k) return false;
      return true;
    },
    afloat(pl) { return SV_FLEET.length - this.wrecks[pl].length; },
    shotAt(pl, q) { return this.shots[pl].some(s => s.q === q); }, // has pl fired at q?
    get followPrompt() { return this.prompt0(); },
    prompt0(pl = this.toMove) {
      if (this.stage === 'setup') return 'Set out your fleet: Another arrangement draws a new one. Press Ready when you like it.';
      return `Fire: choose a square of the other sea. ${this.left} ${this.left === 1 ? 'shot' : 'shots'} left in this salvo.`;
    },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      if (this.stage === 'setup') return this.ready[pl] ? [] : [{ pl, kind: 'shuffle', label: 'Another arrangement' }, { pl, kind: 'ready', label: 'Ready' }];
      const out = [];
      for (let q = 0; q < 100; q++) if (!this.shotAt(pl, q)) out.push({ pl, kind: 'shot', q });
      return out;
    },
    who(pl) { return pl === 0 ? 'You' : 'The Scribe'; },
    apply(m) {
      const pl = m.pl, opp = 1 - pl, me = pl === 0;
      if (m.kind === 'shuffle') { // drawn here (online, by the referee, and sent with the move)
        this.fleet[pl] = m.layout && this.fleetOk(pl, m.layout) ? m.layout.slice() : this.arrange(pl);
        return { note: '', events: [{ type: 'arrange' }], moveFacts: { layout: this.fleet[pl].slice() } };
      }
      if (m.kind === 'ready') {
        this.ready[pl] = true;
        if (this.ready[opp]) { this.stage = 'fire'; this.toMove = 0; this.round = [this.afloat(0), this.afloat(1)]; this.left = this.round[0]; return { note: `${me ? 'You are' : 'The Scribe is'} ready. You fire first: nine shots.`, events: [{ type: 'begin' }] }; }
        this.toMove = opp;
        return { note: me ? 'You are ready. The Scribe sets out its fleet.' : 'The Scribe is ready.' };
      }
      // A shot: a miss, or a hit on the ship there (and perhaps the last of it).
      const i = this.fleet[opp].indexOf(svCard(opp, m.q)), rec = { q: m.q, hit: i >= 0 ? 1 : 0, ship: i >= 0 ? svShip(i) : -1, sunk: 0 };
      this.shots[pl].push(rec); this.left--; this.last = { pl, q: m.q };
      let note;
      if (i < 0) note = `${svName(m.q)}: a miss.`;
      else {
        const k = rec.ship, cells = this.fleet[opp].slice(SV_START[k], SV_START[k + 1]).map(svCell), name = SV_FLEET[k][0];
        if (cells.every(q => this.shotAt(pl, q))) {
          rec.sunk = 1; this.wrecks[opp].push({ ship: k, cells });
          note = `${svName(m.q)}: a hit, and ${me ? 'the Scribe\'s' : 'your'} ${name} is sunk.`;
        } else note = `${svName(m.q)}: a hit on ${me ? 'the Scribe\'s' : 'your'} ${name}.`;
      }
      // The round: the first player's salvo, then the second's, each as many shots as that side had ships afloat
      // when the round began. The second player fires the round out even after losing its last ship.
      if (!this.finishRound) { // each salvo by itself: the first to sink the fleet wins, and losses count at once
        if (!this.afloat(opp)) { this.over = { winner: pl, text: me ? 'You have sunk the Scribe\'s whole fleet.' : 'The Scribe has sunk your whole fleet.' }; return { note, shot: rec }; }
        if (this.left <= 0) { this.salvos++; this.toMove = opp; this.left = this.afloat(opp); }
        return { note, shot: rec };
      }
      if (!this.afloat(opp)) {
        if (pl === 1) { this.over = this.sunkAll === 0 ? { winner: -1, text: 'Both fleets went down in the same round: a draw.' } : { winner: 1, text: 'The Scribe has sunk your whole fleet.' }; return { note, shot: rec }; }
        this.sunkAll = 0; this.left = 0;
      }
      if (this.left <= 0) {
        this.salvos++;
        if (pl === 0) { this.toMove = 1; this.left = this.round[1]; }
        else if (this.sunkAll === 0) { this.over = { winner: 0, text: 'You have sunk the Scribe\'s whole fleet.' }; return { note, shot: rec }; }
        else { this.toMove = 0; this.round = [this.afloat(0), this.afloat(1)]; this.left = this.round[0]; }
      }
      return { note, shot: rec };
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    result() { return this.over; },
    ended() { return !!this.over; },
    final() { return this.over; },
    /* The Scribe's aim. It knows only its own shots: the hits not yet sunk, and which ship each struck; the
     * squares round a sunk ship, which must be empty; and how many of each ship are still afloat. Fair and Sharp
     * count, for each open square, the ways the ships still afloat could lie over it (and Sharp only the ways
     * that agree with every hit); a hit not yet sunk is chased along its line. Gentle shoots at random, but
     * follows up a hit. */
    aim(pl) {
      const opp = 1 - pl, shot = new Map(this.shots[pl].map(s => [s.q, s])), empty = new Set();
      for (const s of this.shots[pl]) if (!s.hit) empty.add(s.q);
      for (const w of this.wrecks[opp]) w.cells.forEach(q => svNear(q).forEach(x => { if (!w.cells.includes(x)) empty.add(x); }));
      const open = []; for (let q = 0; q < 100; q++) if (!shot.has(q) && !empty.has(q)) open.push(q);
      const pool = open.length ? open : Array.from({ length: 100 }, (_, q) => q).filter(q => !shot.has(q));
      // The hits not yet sunk, ship by ship.
      const live = new Map();
      for (const s of this.shots[pl]) if (s.hit && !this.wrecks[opp].some(w => w.ship === s.ship)) { if (!live.has(s.ship)) live.set(s.ship, []); live.get(s.ship).push(s.q); }
      const lvl = LEVEL.name;
      // Sinking comes first, as each ship sunk is a shot fewer in every salvo to come; Sharp weighs the squares
      // that could finish one by how many of its sampled fleets cover them.
      const counts = lvl === 'sharp' ? this.sample(pl, empty) : null;
      if (live.size) {
        // Chase the ship with most hits: along its line if two are known, else the four squares beside the hit.
        const [k, hits] = [...live].sort((a, b) => b[1].length - a[1].length)[0], n = SV_FLEET[k][1];
        const lines = SV_LINES[n].filter(l => hits.every(q => l.includes(q)) && l.every(q => hits.includes(q) || pool.includes(q)));
        const score = new Map();
        for (const l of lines) for (const q of l) if (!hits.includes(q)) score.set(q, (score.get(q) || 0) + 1);
        if (score.size) {
          if (counts && counts.size) for (const [q, v] of score) score.set(q, v + (counts.get(q) || 0) / 40);
          const qs = [...score].sort((a, b) => b[1] - a[1]);
          if (lvl === 'gentle') return qs[(Math.random() * qs.length) | 0][0];
          const top = qs.filter(x => x[1] === qs[0][1]);
          return top[(Math.random() * top.length) | 0][0];
        }
      }
      if (lvl === 'gentle') return pool[(Math.random() * pool.length) | 0];
      if (counts && counts.size) { let best = -1, bv = -1; for (const [q, v] of counts) { const w = v + Math.random() * 0.5; if (w > bv) { bv = w; best = q; } } return best; }
      // Hunting: how many ways each afloat ship could cover each open square.
      const sunk = new Set(this.wrecks[opp].map(w => w.ship)), score = new Map(pool.map(q => [q, 0]));
      const known = new Set([...live.values()].flat());
      SV_FLEET.forEach(([, n], k) => {
        if (sunk.has(k)) return;
        for (const l of SV_LINES[n]) {
          if (!l.every(q => score.has(q) || (lvl === 'sharp' && known.has(q) && (live.get(k) || []).includes(q)))) continue;
          for (const q of l) if (score.has(q)) score.set(q, score.get(q) + 1);
        }
      });
      let best = [], bv = -1;
      for (const [q, v] of score) { const w = v + Math.random() * (lvl === 'sharp' ? 0.2 : 1.2); if (w > bv) { bv = w; best = [q]; } }
      return best[0] ?? pool[0];
    },
    // Sharp: fleets drawn at random that agree with everything it knows (each hit on the ship it named, the sunk
    // ships where they lie, no ship on a miss or beside another): how many of them cover each open square.
    sample(pl, empty) {
      const opp = 1 - pl, hitsOf = new Map(), shot = new Set(this.shots[pl].map(s => s.q)), sunk = new Map(this.wrecks[opp].map(w => [w.ship, w.cells]));
      for (const s of this.shots[pl]) if (s.hit) { if (!hitsOf.has(s.ship)) hitsOf.set(s.ship, []); hitsOf.get(s.ship).push(s.q); }
      const allHits = new Set(this.shots[pl].filter(s => s.hit).map(s => s.q)), count = new Map();
      const order = SV_FLEET.map((f, k) => k).sort((a, b) => (hitsOf.has(b) - hitsOf.has(a)) || SV_FLEET[b][1] - SV_FLEET[a][1]);
      let got = 0;
      for (let t = 0; t < 4000 && got < 160; t++) {
        const used = new Set(), near = new Set(), lay = [];
        let ok = true;
        for (const k of order) {
          let lines;
          if (sunk.has(k)) lines = [sunk.get(k)];
          else {
            const mine = hitsOf.get(k) || [];
            lines = SV_LINES[SV_FLEET[k][1]].filter(l => l.every(q => !empty.has(q) && !near.has(q) && (!allHits.has(q) || mine.includes(q))) && mine.every(q => l.includes(q)));
          }
          if (!lines.length) { ok = false; break; }
          const l = lines[(Math.random() * lines.length) | 0];
          if (l.some(q => near.has(q))) { ok = false; break; }
          l.forEach(q => { used.add(q); svNear(q).forEach(x => near.add(x)); }); lay.push(l);
        }
        if (!ok) continue;
        got++;
        for (const q of used) if (!shot.has(q)) count.set(q, (count.get(q) || 0) + 1);
      }
      return got < 20 ? null : count;
    },
    aiPlan(pl) {
      if (this.over || pl !== this.toMove) return [];
      if (this.stage === 'setup') return [{ pl, kind: 'ready' }];
      return [{ pl, kind: 'shot', q: this.aim(pl) }];
    },
  };
