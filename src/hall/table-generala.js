// Generala at a café table: the five dice in the felt tray, kept dice lined up along its near edge, the score
// card beside it. Click a die to keep or free it; Throw, and the boxes to fill, are buttons. Every player throws
// the same five dice in turn, as at a real table.
const GENERALA_P = {
  camW: 0.7, camD: 0.5, camElev: 66,
  intro() {
    const G = GAMES.generala, names = G.seatList().slice(1).map(s => G.who(s));
    return `${names.length > 1 ? `${['', '', 'Two', 'Three', 'Four'][G.n]} players: you, ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : `You and ${names[0]}`}, ${G.boxes().length} boxes each. ` + this.prompt();
  },
  prompt() { const G = GAMES.generala; return G.toMove === ME() || G.over ? G.prompt0() : `${G.who(G.toMove)} ${G.v(G.toMove, 'are', 'is')} throwing.`; },
  choosePrompt() { return GAMES.generala.prompt0(); },
  y: () => GAMES.generala.surface,
  setup(ex) {
    const G = GAMES.generala;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex;
    if (!this.dice || this.dice[0].parent !== ex.group) {
      this.dice = Array.from({ length: 5 }, () => { const d = ddDie(); ex.group.add(d); return d; });
      this.cup = ddCup(); ex.group.add(this.cup);
      this.card = gnCard(); ex.group.add(this.card);
    }
    // A cell over every box of every column, to click (it shows only as a glow when it can be filled). Made
    // afresh each time, as the number of players and of boxes can change between games.
    for (const col of this.cells || []) for (const m of Object.values(col)) ex.group.remove(m);
    const hit = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    this.cells = G.seatList().map(() => ({}));
    for (const s of G.seatList()) G.boxes().forEach((b, r) => {
      const c = gnCell(G.n, G.boxes().length, s, r), m = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.02, c.w - 0.022), 0.002, Math.max(0.008, c.d - 0.019)), hit);
      m.position.set(c.x, this.y() + 0.002, c.z); ex.group.add(m); this.cells[s][b] = m;
    });
    this.card.position.set(GN_CARD.x, this.y() + 0.001, GN_CARD.z);
    this.cup.position.copy(this.cupRest());
    this.layout(true);
  },
  leave(ex) {
    ex.group.userData.display.forEach(m => { m.visible = true; });
    for (const d of this.dice || []) ex.group.remove(d);
    if (this.cup) ex.group.remove(this.cup);
    if (this.card) ex.group.remove(this.card);
    for (const col of this.cells || []) for (const m of Object.values(col)) ex.group.remove(m);
    this.dice = null; this.cup = null; this.card = null; this.cells = null;
  },
  cupRest() { return V3(GN_TRAY.x - 0.28, this.y(), GN_TRAY.z + 0.16); },
  // Where die i lies: kept dice in a row along the tray's near edge; the rest scattered in the felt (a spot that
  // depends on the throw, so each throw lands differently); before the first throw, all five wait beside the cup.
  spot(i) {
    const G = GAMES.generala, y = this.y() + DD_SIZE / 2;
    if (!G.rolls) return V3(GN_TRAY.x - 0.2 + (i % 3) * 0.032, y, GN_TRAY.z + 0.05 + ((i / 3) | 0) * 0.032 + 0.03);
    if (G.held[i]) return V3(GN_TRAY.x - 0.1 + i * 0.05, y, GN_TRAY.z + GN_TRAY.d / 2 - 0.035);
    const h = (i * 7919 + G.rolls * 104729 + G.turnNo * 31 + G.toMove * 17 + G.faces[i] * 13) % 997 / 997;
    const a = (i + 0.5) / 5;
    return V3(GN_TRAY.x - GN_TRAY.w / 2 + 0.05 + a * (GN_TRAY.w - 0.1) + (h - 0.5) * 0.03, y, GN_TRAY.z - 0.07 + ((h * 7) % 1) * 0.1);
  },
  yaw(i) { const G = GAMES.generala; return ((i * 37 + G.rolls * 11 + G.faces[i] * 5) % 13 - 6) * 0.09; },
  layout(instant) {
    const G = GAMES.generala, jobs = [];
    this.dice.forEach((d, i) => {
      ddShow(d, G.faces[i], this.yaw(i));
      const to = this.spot(i);
      if (instant || d.position.distanceTo(to) < 1e-4) d.position.copy(to); else jobs.push(hop(d, to, 0.22, 0.02));
    });
    this.card.userData.write(G);
    return Promise.all(jobs);
  },
  meshesFor(m) { return m.kind === 'hold' ? [this.dice[m.i]] : m.kind === 'score' ? [this.cells && this.cells[m.seat][m.box]] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.generala, tok = play.token, res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'hold') { sfx.move && sfx.move(G, m, res); await this.layout(); continue; }
      if (e.type === 'roll') {
        // The thrown dice go into the cup, are shaken, and tumble out across the felt.
        sfx.roll(G);
        const cupAt = V3(GN_TRAY.x - 0.05, this.y(), GN_TRAY.z - 0.02);
        await hop(this.cup, cupAt, 0.25, 0.08);
        if (tok !== play.token) return res;
        e.dice.forEach(i => { this.dice[i].position.copy(cupAt).setY(this.y() + DD_SIZE / 2); this.dice[i].visible = false; });
        const base = this.cup.position.clone();
        await tween(0.45, t => { this.cup.position.set(base.x + Math.sin(t * 40) * 0.007 * (1 - t), base.y + Math.abs(Math.sin(t * 20)) * 0.02, base.z + Math.cos(t * 33) * 0.007 * (1 - t)); });
        if (tok !== play.token) return res;
        e.dice.forEach(i => { this.dice[i].visible = true; });
        const spin = e.dice.map(i => [this.dice[i], (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9]);
        const tumble = tween(0.42, t => { for (const [d, a, b] of spin) if (t < 0.85) { d.rotation.x += a * 0.02; d.rotation.z += b * 0.02; } });
        await Promise.all([this.layout(), tumble, hop(this.cup, this.cupRest(), 0.35, 0.06)]);
        if (tok !== play.token) return res;
        this.dice.forEach((d, i) => ddShow(d, G.faces[i], this.yaw(i)));
        continue;
      }
      if (e.type === 'score') { this.card.userData.write(G); sfx.card && sfx.card(); await wait(350); if (tok !== play.token) return res; await this.layout(); }
    }
    return res;
  },
  score() {
    const G = GAMES.generala, n = seatLabels(G, G.SEATS.slice(0, G.n));
    return G.seatList().map(s => [n[s], G.total(s)]).concat([`turn ${Math.min(G.turnNo, G.boxes().length)} of ${G.boxes().length}`]);
  },
};
