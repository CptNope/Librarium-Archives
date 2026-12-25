  /* --------------------------------------------------------- The Game of Hope (0.96.0)
   * Das Spiel der Hofnung, by Johann Kaspar Hechtel, Nuremberg 1799: a race with two dice over thirty-six picture
   * cards laid six by six. pos[pl][0] is a player's card (0 before the first throw), held[pl] whether they are kept
   * there (the Coffin, the Alps, the Cross), purse[pl] their marks and pot the cash box. */
  const HOPE_NAMES = ['', 'Rider', 'Clover', 'Ship', 'House', 'Wood', 'Thundercloud', 'Snake', 'Coffin', 'Posy', 'Scythe', 'Rod', 'Birds', 'Child', 'Fox', 'Bear', 'Star', 'Stork', 'Dog', 'Tower', 'Garden', 'Alps', 'Path', 'Mice', 'Heart', 'Ring', 'Book', 'Letter', 'Youth', 'Girl', 'Lily', 'Sun', 'Moon', 'Key', 'Fish', 'Anchor', 'Cross'];
  // The playing cards printed at the head of each: suit 0 spades (leaves), 1 hearts, 2 diamonds (bells), 3 clubs (acorns).
  const HOPE_CARDS = ['', '9:1', '6:2', '10:0', 'K:1', '7:1', 'K:3', 'Q:3', '9:2', 'Q:0', 'J:2', 'J:3', '7:2', 'J:0', '9:3', '10:3', '6:1', 'Q:1', '10:1', '6:0', '8:0', '8:3', 'Q:2', '7:3', 'J:1', 'A:3', '10:2', '7:0', 'A:1', 'A:0', 'K:0', 'A:2', '8:1', '8:2', 'K:2', '9:0', '6:3'];
  const HOPE_AT = { // what a card does: to, pay, win (marks from the box) or hold; the Rod (11) and the Heart (24) offer a choice
    3: { to: 12, note: 'The Ship sails for the Canary Islands, and the Birds on 12.' }, 4: { pay: 2, note: 'Two marks for the doorkeeper at the House.' }, 6: { to: 2, note: 'Thunder! Back to the Clover on 2.' }, 7: { pay: 3, note: 'Three marks, or the Snake bites.' },
    8: { hold: 1, note: 'The Coffin.' }, 14: { to: 5, note: 'Led astray by the Fox, into the Wood on 5.' }, 16: { win: 6, note: 'A lucky Star: six marks from the box.' }, 19: { pay: 2, note: 'Two marks to see the view from the Tower.' }, 21: { hold: 1, note: 'Up in the Alps.' },
    22: { to: 20, note: 'The Path winds round the mountains and back to the Garden on 20.' }, 25: { win: 3, note: 'A Ring: three marks from the box.' }, 26: { to: 20, note: 'A spell in the Book: back to the Garden on 20.' }, 27: { pay: 2, note: 'Two marks to whoever brought the Letter.' },
    28: { to: 31, note: 'The Youth leads on to the Sun of Hope on 31.' }, 29: { to: 32, note: 'The Girl leads on to the Moon on 32.' }, 33: { win: 2, note: 'The Key: two marks from the box.' }, 34: { pay: 2, note: 'Two marks for the Fish.' }, 36: { hold: 1, note: 'One step too far: the Cross.' },
  };
  let hopeWait = null; // turns still to come, on average, from each card: [free, held]
  const HOPE = {
    ...PLAYERS, maxPlayers: 4, COLOURS: ['Red', 'Blue', 'Green', 'Yellow'],
    id: 'hope', name: 'The Game of Hope', dice: true, pipDice: true, autoMove: true, first: 0, N: 1, HOME: 35, STAKE: 8, PURSE: 20, NAMES: HOPE_NAMES, CARDS: HOPE_CARDS, SPECIAL: HOPE_AT,
    rules: [
      'Everyone puts eight marks in the box. Throw two dice and move your piece that many cards along the six rows. The first to land exactly on the Anchor of Hope (35) wins, and takes the box.',
      'Some cards carry you off. The Ship (3) sails to 12; the Thundercloud (6) sends you back to 2; the Fox (14) leads you into the Wood on 5; the Path (22) and the Book (26) go back to the Garden on 20; the Youth (28) leads to the Sun on 31, and the Girl (29) to the Moon on 32.',
      'Some cost marks, paid into the box: the House (4), the Tower (19), the Letter (27) and the Fish (34) two each, the Snake (7) three. Some pay you from it: the Star (16) six, the Ring (25) three, the Key (33) two.',
      'In the Coffin (8), in the Alps (21) and at the Cross (36) you are held until another player lands there too, or until you throw a double, which you then move.',
      'At the Rod (11) choose: pay two marks, or go on to the Child on 13. At the Heart (24) you must offer it to the Youth on 28 or the Girl on 29, and wait there; this time they do not lead you on.',
      'If a throw would take you past the Cross, go back instead by what is left over: from 32, a throw of 8 takes you to 28.',
      'Two, three or four can play: choose how many in Options, and whether the Scribe or a friend takes each seat.'
    ],
    source: 'The leaflet sold with the cards, in the English translation by Steph Myriel Es-Tragon of the copy in the British Museum. It sends a woman from the Heart to the Youth and a man to the Girl; here you choose. It asks six to eight marks of each player, and any number may play. Its forfeits and songs, to be performed at some of the cards, are left to you.',
    init() {
      this.n = this.playerCount(); this.colours = this.COLOURS.slice(0, this.n); this.pos = this.seatList().map(() => [0]); this.held = this.seatList().map(() => false);
      this.purse = this.seatList().map(() => this.PURSE); this.pot = this.STAKE * this.n;
    },
    roll() { const a = 1 + ((Math.random() * 6) | 0), b = 1 + ((Math.random() * 6) | 0); return { faces: [a, b], value: a + b }; },
    skipTurn() { return ''; },
    // Where a throw leads, before the card has its say.
    land(from, v) { const to = from + v; return to > 36 ? from - (to - 36) : to; },
    plan(pl, roll, pickTo) {
      const from = this.pos[pl][0], v = roll.value, notes = [], path = [], me = this.who(pl), is = this.v(pl, 'are', 'is');
      if (this.held[pl]) { if (roll.faces[0] !== roll.faces[1]) return { pl, i: 0, from, to: from, path, hold: true, pay: 0, win: 0, notes: [`No double: ${this.whom(pl)} ${this.v(pl, 'stay')} ${this.where(from)}.`] }; notes.push(`A double! ${me} ${is} free.`); }
      let at = this.land(from, v), hold = false, pay = 0, win = 0;
      if (from + v > 36) { notes.push(`${me} ${this.v(pl, 'overshoot')} and ${this.v(pl, 'go', 'goes')} back.`); path.push(at); } else for (let s = from + 1; s <= at; s++) path.push(s);
      if (at === 35) notes.push(`${me} ${this.v(pl, 'reach', 'reaches')} the Anchor of Hope and ${this.v(pl, 'take')} the box: ${this.pot} marks.`);
      else if (at === 11 && pickTo) { if (pickTo === 13) { at = 13; path.push(13); notes.push(`${me} ${this.v(pl, 'slip')} past the Rod to the Child on 13.`); } else { pay = 2; notes.push(`Two marks to be let off the Rod.`); } }
      else if (at === 24 && pickTo) { at = pickTo; path.push(at); notes.push(`${me} ${this.v(pl, 'offer')} the Heart to the ${HOPE_NAMES[at]} on ${at}, and ${this.v(pl, 'wait')} there.`); }
      else { const s = HOPE_AT[at]; if (s) { notes.push(s.note); if (s.to) { at = s.to; path.push(at); } hold = !!s.hold; pay = s.pay || 0; win = s.win || 0; if (hold) notes.push(`${me} ${is} held there until someone else comes, or a double.`); } else notes.push(`${me} ${this.v(pl, 'come', 'comes')} to the ${HOPE_NAMES[at]}.`); }
      return { pl, i: 0, from, to: at, path, hold, pay, win, notes };
    },
    where(n) { return n === 8 ? 'in the Coffin' : n === 21 ? 'in the Alps' : n === 36 ? 'at the Cross' : `on ${n}`; },
    legal(pl, value, roll) {
      const r = roll || { faces: [value, 0], value }, free = !this.held[pl] || r.faces[0] === r.faces[1], at = free ? this.land(this.pos[pl][0], r.value) : 0;
      if (at === 11) return [{ ...this.plan(pl, r, 11), label: 'Pay 2 marks' }, { ...this.plan(pl, r, 13), label: 'On to the Child (13)' }];
      if (at === 24) return [{ ...this.plan(pl, r, 28), label: 'To the Youth (28)' }, { ...this.plan(pl, r, 29), label: 'To the Girl (29)' }];
      return [this.plan(pl, r)];
    },
    steps(m) { return m.path; },
    apply(m) {
      const pl = m.pl, notes = m.notes.slice(); this.pos[pl][0] = m.to;
      if (m.path.length) for (const o of this.others(pl)) if (this.held[o] && this.pos[o][0] === m.to) { this.held[o] = false; notes.push(`That sets ${this.whom(o)} free.`); }
      this.held[pl] = m.hold;
      const paid = Math.min(m.pay, this.purse[pl]), won = m.to === 35 ? this.pot : Math.min(m.win, this.pot);
      this.purse[pl] += won - paid; this.pot += paid - won; if (paid < m.pay) notes.push(paid ? 'That is the last of the purse.' : 'But the purse is empty.'); if (won < m.win) notes.push(won ? 'That is all there was.' : 'But the box is empty.');
      return { moved: [], note: notes.join(' ') };
    },
    extra() { return false; }, extraNote: '',
    done(pl) { return this.pos[pl][0] === 35; }, home(pl) { return this.pos[pl][0] === 35 ? 1 : 0; },
    /* The two choices, weighed by how many turns are still to come on average from each card for a player alone on
     * the road, worked out once by going over every throw until the numbers settle. */
    waits() {
      if (hopeWait) return hopeWait; const E = Array.from({ length: 37 }, () => [20, 20]); E[35] = [0, 0];
      for (let k = 0; k < 400; k++) for (let at = 0; at <= 36; at++) { if (at === 35) continue; let f = 0, h = 0;
        for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) { let to = this.land(at, a + b), hold = 0; const s = HOPE_AT[to]; let e; if (to === 11) e = Math.min(E[11][0], E[13][0]); else if (to === 24) e = Math.min(E[28][0], E[29][0]); else { if (s && s.to) to = s.to; if (s && s.hold) hold = 1; e = E[to][hold]; } f += e; h += a === b ? e : E[at][1]; }
        E[at] = [1 + f / 36, 1 + h / 36]; }
      return hopeWait = E;
    },
    aiPlan(pl, moves) {
      if (moves.length < 2 || LEVEL.name === 'gentle') return [moves[(Math.random() * moves.length) | 0]];
      const E = this.waits(), cost = m => E[m.to][0] + m.pay * 0.02; return [moves.slice().sort((a, b) => cost(a) - cost(b))[0]];
    },
    ai(moves) { return this.aiPlan(moves[0].pl, moves)[0]; },
  };

