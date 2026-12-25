/* Presenters for Belote, Canasta, Teen Patti and Dou Dizhu, on the sheet of table-parlour.js: the state says where
 * every card lies, and each move carries the cards there. */
const BELOTE_P = pfSheet('belote', {
  view: { camW: 1.1, camD: 0.9, camElev: 64 }, scale: 1.2,
  intro: G => `You sit South; North, across the table, is your partner. ${G.who(G.dealer)} ${G.v(G.dealer, 'deal', 'deals')}. `,
  from: y => V3(-0.2, y + 0.01, 0.02), away: (G, y) => V3(-0.45, y, 0.3),
  lay: (G, e, y) => { const p = wsTrickSpot(e.seat, y + 0.002 + Math.max(0, (G.trick.length || 4) - 1) * 0.0006); return [p, wsYaw(e.seat) + Math.sin(e.card * 2.7) * 0.08]; },
  layout(G, y) {
    const cards = G.hands.flatMap((h, s) => h.map((c, i) => [c, pfFan(s, 4, i, h.length, y, 0), pfYaw(s, 4), s === ME()])); G.trick.forEach((t, k) => cards.push([t.card, wsTrickSpot(t.seat, y + 0.002 + k * 0.0006), wsYaw(t.seat) + Math.sin(t.card * 2.7) * 0.08, true]));
    if (G.trump < 0) cards.push([G.up, V3(0.06, y + 0.001, 0), 0, G.need !== 'next']);
    const pile = (n, x, z) => Array.from({ length: n }, (_, k) => [V3(x, y + 0.001 + k * 0.0011, z), Math.sin(k * 5) * 0.05]);
    return { cards, backs: [...(G.trump < 0 ? pile(11, -0.05, 0) : []), ...[0, 1].flatMap(t => pile(G.tricks[t] * 4, 0.43, t === (ME() & 1) ? 0.3 : -0.3))] };
  },
  score(G) { const [a, b] = sideLabels(G, ['You and North', 'West and East']), T = G.trump >= 0 ? `${asPack(EU_SUIT_WORDS[G.trump])} trumps · tricks ${G.tricks[0]}–${G.tricks[1]}` : 'making trumps'; return [[a, G.score[0]], [b, G.score[1]], `to ${G.target} · ${T}`]; },
});
const EU_SUIT_WORDS = ['spades', 'hearts', 'diamonds', 'clubs'];

// The second joker is the coloured one: faces 52 (colour) and 54 (black and white) in card-packs.js.
const jokerPair = f => (f === 52 ? 54 : f === 53 ? 52 : f);
const CNA_ORDER = [0, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3]; // melds left to right, aces first
const CANASTA_P = pfSheet('canasta', {
  view: { camW: 1.2, camD: 1.0, camElev: 66 }, scale: 1.14, face: c => jokerPair(c % 54),
  intro: G => `${G.variant === 'one' ? 'One hand' : 'To 5,000'}, fifteen cards each. You need two canastas to go out. `,
  from: y => V3(-0.05, y + 0.02, 0), away: (G, y) => V3(-0.05, y + 0.01, 0),
  lay: (G, e, y) => [V3(0.05, y + 0.01, 0), 0],
  layout(G, y) {
    const cards = [], near = pl => pl === ME(), up = pl => near(pl) || G.stage === 'next' || !!G.over;
    G.hands.forEach((h, pl) => h.forEach((c, i) => { const p = pfFan(pl, 2, i, h.length, y, 0); p.z += near(pl) ? 0.07 : -0.07; cards.push([c, p, near(pl) ? 0 : Math.PI, up(pl)]); }));
    const loose = G.owed || []; // the rest of a pile being taken waits where it lay
    G.pile.concat(loose).forEach((c, k) => cards.push([c, V3(0.05 + Math.sin(c * 1.9) * 0.004, y + 0.001 + k * 0.0006, 0), CANASTA_WILD(c) ? Math.PI / 2 : Math.sin(c * 3.1) * 0.06, true]));
    G.melds.forEach((M, pl) => { // a finished canasta is squared up, a red card on top if it is natural and a black one if not
      const rs = CNA_ORDER.filter(r => M[r].length), step = Math.min(0.104, 0.78 / Math.max(1, rs.length - 1)), sgn = near(pl) ? 1 : -1;
      rs.forEach((r, k) => { const m = M[r], done = m.length > 6, wild = m.some(CANASTA_WILD), order = done ? m.slice().sort((a, b) => CANASTA_TOP(a, wild) - CANASTA_TOP(b, wild)) : m; order.forEach((c, i) => cards.push([c, V3(sgn * ((k - (rs.length - 1) / 2) * step - 0.03), y + 0.001 + i * 0.0006, sgn * (0.135 + (done ? 0 : Math.min(0.018, 0.075 / Math.max(1, m.length - 1)) * i))), near(pl) ? 0 : Math.PI, true])); });
    });
    G.reds.forEach((m, pl) => m.forEach((c, i) => cards.push([c, V3(near(pl) ? 0.45 : -0.45, y + 0.001 + i * 0.0006, (near(pl) ? 1 : -1) * (0.035 + i * 0.024)), near(pl) ? 0 : Math.PI, true])));
    G.blacks.forEach((m, pl) => m.forEach((c, i) => cards.push([c, V3((near(pl) ? 1 : -1) * 0.44, y + 0.001 + i * 0.0006, (near(pl) ? 1 : -1) * (0.13 + i * 0.018)), near(pl) ? 0 : Math.PI, true])));
    return { cards, backs: Array.from({ length: Math.min(40, Math.ceil(G.stock.length / 2)) }, (_, k) => [V3(-0.05, y + 0.001 + k * 0.001, 0), 0]) };
  },
  score(G) { const can = pl => G.melds[pl].filter(m => m.length > 6).length, now = pl => (G.stage === 'next' || G.over ? G.score[pl] : G.score[pl] + G.points(G.melds[pl].flat())); return [['You', now(0)], ['Scribe', now(1)], `canastas ${can(0)}–${can(1)} · cards ${G.hands[0].length}–${G.hands[1].length} · stock ${G.stock.length}`]; },
});
const CANASTA_WILD = c => GAMES.canasta.isWild(c), CANASTA_TOP = (c, wild) => { const f = c % 54, su = (f / 13) | 0, red = f < 52 && (su === 1 || su === 2); return !CANASTA_WILD(c) && red !== wild ? 1 : 0; };

let tptChips = null; // one set of chips, laid afresh at each move
const TEENPATTI_P = pfSheet('teenpatti', {
  view: { camW: 1.12, camD: 0.92, camElev: 64 }, scale: 1.25,
  intro: G => `${['', '', 'Two', 'Three', 'Four', 'Five', 'Six'][G.n]} players: you, ${pfNames(G)}. Everyone puts in one chip, and the cards are face down, yours too. `,
  from: y => V3(0, y + 0.02, 0), away: (G, y) => V3(0, y, 0),
  layout(G, y) {
    const cards = []; G.hands.forEach((h, s) => h.forEach((c, i) => {
      if (G.folded[s] && !G.shown.includes(s)) { cards.push([c, V3(-0.01 + i * 0.006, y + 0.001 + (s * 3 + i) * 0.0005, -0.03 + s * 0.01), 0.4 + s * 0.5, false]); return; }
      cards.push([c, pfFan(s, G.n, i, 3, y, s === ME() ? 0 : 0.02), pfYaw(s, G.n), G.shown.includes(s) || (s === ME() && G.seen[s])]);
    })); return { cards };
  },
  extras(G, y, add) {
    if (!tptChips) tptChips = chipSet(new THREE.Group(), 900); const stacks = [];
    for (const s of G.seatList()) { const p = rtSeat(s, G.n), near = p.rel === 0, a = near ? rtAt(p, 0, 0.33, 0.3, 0) : rtAt(p, G.n > 4 ? 0.3 : 0.4, G.n > 4 ? 0.22 : 0.33, G.n > 4 ? 0.14 : 0.23, 0), b = rtAt(p, 0.17, 0.13, 0, 0), col = near ? 2 : [1, 3, 4, 6, 0, 5][s % 6]; stacks.push(...chipStacks(a.x - 0.046, a.z - 0.03, G.purse[s], col, 0.031)); if (G.put[s]) stacks.push(...chipStacks(b.x, b.z, G.put[s], col, 0.031)); }
    tptChips.userData.lay(stacks, y); add(tptChips);
  },
  score(G) { const n = seatLabels(G, G.SEATS.slice(0, G.n)); return G.purse.map((p, s) => [n[s], G.folded[s] && G.stage !== 'next' ? `${p} (out)` : `${p}${G.stage !== 'next' && G.seen[s] ? ' (seen)' : ''}`]).concat([`pot ${G.pot} · stake ${G.stake} · deal ${G.dealNo} of ${G.limit}`]); },
});

const DOUDIZHU_P = pfSheet('doudizhu', {
  view: { camW: 1.12, camD: 0.92, camElev: 64 }, scale: 1.15, face: jokerPair,
  intro: () => 'You, West and East, seventeen cards each. ',
  from: y => V3(0, y + 0.02, -0.05), away: (G, y) => V3(-0.3, y, 0.02),
  lay: (G, e, y, i) => ddzSpot(e.seat, i, e.cards.length, y),
  layout(G, y) {
    const cards = []; G.hands.forEach((h, s) => h.forEach((c, i) => { const p = pfFan(s, 3, i, h.length, y, 0); if (s === ME() && G.marked.includes(c)) { p.z -= 0.04; p.y += 0.005; } cards.push([c, p, pfYaw(s, 3), s === ME() || G.stage === 'next' || !!G.over]); }));
    if (G.stage === 'bid') G.bottom.forEach((c, i) => cards.push([c, V3((i - 1) * 0.09, y + 0.001, -0.02), 0, false]));
    if (G.last && G.stage !== 'bid') G.last.cards.slice().sort((a, b) => ddzTopOrder(b) - ddzTopOrder(a)).forEach((c, i, a) => { const [p, ry] = ddzSpot(G.last.seat, i, a.length, y); cards.push([c, p, ry, true]); });
    const gone = G.pile.length - (G.last ? G.last.cards.length : 0); return { cards, backs: Array.from({ length: Math.max(0, gone) }, (_, k) => [V3(-0.3, y + 0.001 + k * 0.001, 0.02), 0.2]) };
  },
  extras(G, y, add) { if (G.lord < 0) return; const p = rtSeat(G.lord, 3), m = ddzHat(), at = p.rel === 0 ? V3(0.46, 0, 0.2) : rtAt(p, 0.3, 0.2, p.rel === 1 ? -0.2 : 0.2, 0); m.position.set(at.x, y + 0.004, at.z); add(m); },
  score(G) { const n = seatLabels(G, G.SEATS); return G.score.map((x, s) => [n[s], `${x > 0 ? '+' : ''}${x}${G.stage === 'next' ? '' : ` (${G.hands[s].length})`}`]).concat([`points (cards) · deal ${G.dealNo} of ${G.limit}${G.bid ? ` · bid ${G.bid}${G.bombs ? ` ×${2 ** G.bombs}` : ''}` : ''}`]); },
});
const ddzTopOrder = c => { const n = GAMES.doudizhu.last.cards.filter(x => ddzFace(x) === ddzFace(c)).length; return n * 20 - ddzFace(c); }, ddzFace = c => (c > 51 ? c - 39 : (c % 13) + (c % 13 < 2 ? 11 : -2));
const ddzSpot = (seat, i, n, y) => { const p = rtSeat(seat, 3), gap = Math.min(0.06, 0.5 / Math.max(1, n - 1)); const c = p.rel === 0 ? V3(0, 0, 0.09) : rtAt(p, 0.13, 0.1, 0, 0); return [V3(c.x + (i - (n - 1) / 2) * gap, y + 0.002 + i * 0.0006, c.z), 0]; };
