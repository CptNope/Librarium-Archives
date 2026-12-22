// Hazard is played at the first dice: two new bone dice and a pile of shillings.
const HZ_UP = { 1: [0, 0, Math.PI / 2], 6: [0, 0, -Math.PI / 2], 2: [0, 0, 0], 5: [Math.PI, 0, 0], 3: [-Math.PI / 2, 0, 0], 4: [Math.PI / 2, 0, 0] }; // turns that bring each face to the top
const hzCoinGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.006, 24);
const HAZARD_P = {
  camW: 1.0,
  intro() { return 'You cast first. ' + this.prompt(); },
  prompt() {
    const G = GAMES.hazard;
    const me = play.cur || 0;
    if (G.stage === 'stake' && G.names) return `Choose your stake: every other player covers it. ${G.names[me] === 'You' ? 'You have' : `${G.names[me]} has`} ${G.purse[me]} shillings.`;
    if (G.stage === 'stake') return `Choose your stake. You have ${G.purse[me]} shillings, ${me ? 'the other player' : asFriend('the Scribe')} ${G.purse[1 - me]}.`;
    if (G.stage === 'main') return 'Call your main, 5 to 9. Seven gives the caster the best odds.';
    return G.pending ? `Throw: you need ${G.chance} before ${G.main}.` : `Throw the dice. Your main is ${G.main}.`;
  },
  choosePrompt: () => '',
  setup(ex) {
    const G = GAMES.hazard;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) {
      ex.pieces = { dice: [cubeDie(0.045, '#efe6d2', '#2a1a10'), cubeDie(0.045, '#efe6d2', '#2a1a10')], coins: [] };
      ex.pieces.dice.forEach(d => ex.group.add(d));
      const mat = new THREE.MeshStandardMaterial({ color: 0xc9cdd2, roughness: 0.3, metalness: 0.75 });
      for (let k = 0; k < 4 * 10; k++) { /* ten shillings for each seat at a table of four */ const c = new THREE.Mesh(hzCoinGeo, mat); ex.group.add(c); ex.pieces.coins.push(c); }
    }
    this.ex = ex;
    ex.pieces.dice.forEach((d, k) => { d.visible = true; d.position.set(-0.05 + k * 0.1, G.surface + 0.0225, 0); d.rotation.set(0, 0.3 * k, 0); });
    ex.pieces.coins.forEach(c => { c.visible = true; });
    this.layCoins(true);
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); if (ex.pieces) { ex.pieces.dice.forEach(d => { d.visible = false; }); ex.pieces.coins.forEach(c => { c.visible = false; }); } },
  // Each purse is a few stacks of shillings in front of its owner; a stake sits in the middle.
  // At three or four, two purses sit on each side, left and right, in taller stacks.
  coinSpot(pl, k) {
    const h = GAMES.hazard.n > 2 ? 10 : 5;
    return V3((pl > 1 ? 0.12 : -0.33) + ((k / h) | 0) * 0.055, GAMES.hazard.surface + 0.003 + (k % h) * 0.0062, pl % 2 ? -0.2 : 0.2);
  },
  potSpot(k) { return V3(0.26 + ((k / 5) | 0) * 0.05, GAMES.hazard.surface + 0.003 + (k % 5) * 0.0062, 0); },
  layCoins(instant) {
    const G = GAMES.hazard, coins = this.ex.pieces.coins, jobs = [];
    const c = G.caster, staked = G.stage === 'main' || G.stage === 'throw' ? G.stake * (G.n > 2 ? G.setters().length : 1) : 0; // the caster's stake, once for each setter
    let k = 0; const spots = [];
    for (const pl of G.seatList()) for (let i = 0; i < G.purse[pl] - (c === pl ? staked : 0); i++) spots.push(this.coinSpot(pl, i));
    for (let i = 0; i < staked; i++) spots.push(this.potSpot(i));
    coins.forEach((m, i) => { const to = spots[i]; if (!to) { m.visible = false; return; } m.visible = true; if (instant || m.position.distanceTo(to) < 0.001) m.position.copy(to); else jobs.push(hop(m, to, 0.35, 0.04)); k++; });
    return Promise.all(jobs);
  },
  meshesFor: () => [],
  ringFor: () => null,
  fromFor: () => null,
  // The caster throws both bones from their own side of the table: they bounce, tumble and come to rest showing the throw.
  throwDice(r) {
    const G = GAMES.hazard, y = G.surface + 0.0225, side = (G.caster || 0) % 2 ? -1 : 1, spun = new THREE.Quaternion();
    return Promise.all(this.ex.pieces.dice.map((d, k) => {
      const up = new THREE.Quaternion().setFromEuler(new THREE.Euler(...HZ_UP[r.faces[k]]));
      const rest = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand(-0.7, 0.7)).multiply(up);
      const to = V3(-0.03 + k * 0.1 + rand(-0.015, 0.015), y, -side * rand(0.01, 0.06)), from = V3(0.06 + k * 0.08, y, side * 0.17);
      const axis = new THREE.Vector3(-side, rand(-0.3, 0.3), rand(-0.6, 0.6)).normalize(), turns = TAU * (1.6 + k * 0.4);
      d.position.copy(from);
      return tween(0.95 + k * 0.12, u => {
        const go = 1 - (1 - u) * (1 - u), left = 1 - go; // fast at first, then slowing to rest
        d.position.lerpVectors(from, to, go);
        d.position.y = y + 0.13 * left * Math.abs(Math.cos(u * Math.PI * 2.5)) + 0.0165 * Math.min(1, left * 6); // a tilted die stands on its edge, not through the cloth
        d.quaternion.copy(spun.setFromAxisAngle(axis, turns * left)).multiply(rest);
      }, u => u);
    }));
  },
  async play(m) {
    const G = GAMES.hazard, tok = play.token;
    if (tok !== play.token) return { note: '' };
    const res = G.apply(m);
    await this.layCoins(false);
    return res;
  },
  score: () => { const G = GAMES.hazard; return [['You', G.purse[0]], ['Scribe', G.purse[1]], `shillings · main ${Math.min(G.rounds + 1, G.ROUNDS)} of ${G.ROUNDS}`]; },
  scores: () => { const G = GAMES.hazard; return multiScores(s => G.purse[s] + (s === G.caster ? ' (casts)' : ''), `shillings · main ${Math.min(G.rounds + 1, G.ROUNDS)} of ${G.ROUNDS}`); },
};
