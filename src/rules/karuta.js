  /* ------------------------------------------------------------- Karuta (0.99.0)
   * Competitive karuta on the hundred poems. The reader reads a poem, and both players race to touch the card with its closing
   * phrases. Here the reading is a clock: every syllable (mora) of a poem has its moment, in thousandths of a second from the
   * start (moment), a touch is { card, t }, and the Scribe's hand is settled when the reading begins (foe). Whoever touches the
   * right card first has it. mat[0] and mat[1] are the two sides, cards (poems 0-99) in places, null where one has gone.
   * Nothing here says what will be read next: a poem is drawn when both are ready for it (draw), from the cards on the mat and
   * the dead ones still to come. Online two people play (online): each is heard by the clock of their own device, the server
   * keeps both hands to itself until the poem is settled (judge), and one move, 'race', then tells what they did. */
  const krtSyll = s => { // a phrase as it is counted: 'koromo hosu chō' is ko ro mo ho su cho o
    const out = []; let r = s, gap = '';
    while (r) { const sp = r.match(/^[\s']+/); if (sp) { gap = sp[0]; r = r.slice(gap.length); continue; } const m = r.match(/^(?:(?:ky|ch|sh|ts|[b-df-hj-np-tv-z])?[aiueo]|(?:ky|ch|sh|ts|[b-df-hj-np-tv-z])?[āīūēō]|n)/i); if (!m) { r = r.slice(1); continue; } out.push(gap + m[0]); if (/[āīūēō]/i.test(m[0])) out.push(''); gap = ''; r = r.slice(m[0].length); }
    return out;
  };
  KRT_POEMS.forEach(p => { p.syl = p.read.map(krtSyll); p.key = p.syl.slice(0, 3).flat().map((s, k, a) => (s.trim() || a[k - 1].trim().slice(-1)).replace(/[āīūēō]/g, c => 'aiueo'['āīūēō'.indexOf(c)])); });
  const KRT_START = 900, KRT_BEAT = 280, KRT_LINE = 340, KRT_HALF = 700, KRT_TIE = 40, KRT_NEVER = 1e9;
  const krtMix = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const KARUTA = {
    id: 'karuta', name: 'Karuta', dice: false, race: true, online: false, first: 0, POEMS: KRT_POEMS,
    variants: [{ id: 'short', label: 'Ten cards each' }, { id: 'calm', label: 'Ten each, unhurried' }, { id: 'full', label: 'Twenty-five each' }], variant: 'short', variantLabel: 'Match',
    setVariant(id) { this.variant = id === 'full' || id === 'calm' ? id : 'short'; },
    get size() { return this.variant === 'full' ? 25 : 10; },
    get rules() {
      const online = this.online, all = [
        `Each side has ${this.size === 25 ? 'twenty-five' : 'ten'} cards, face up. Each shows the closing words of one of the hundred poems. ${this.size === 25 ? 'The other fifty poems are read too, though their cards are not on the mat.' : 'Ten poems more are read whose cards are not on the mat.'} Look the cards over for as long as you like, then begin.`,
        'The reader reads a poem from its first line. Touch the card with its closing words before the Scribe does, on either side of the mat, and it leaves the game. If you do not know the poem, wait: the closing words are read as well.',
        'The first side with no cards left wins.',
        'Take a card from the Scribe\'s side and you send one of your own across in its place. The Scribe does the same to you.',
        'Touch a card on the wrong side, or any card when the poem\'s card is not on the mat, and it is a fault: the other player sends you a card. Touching a wrong card on the right side costs nothing.',
        'If you both have cards to send, they cancel out. A touch at the same moment goes to the player whose side the card is on.',
        'If you think the card is not on the mat, keep your hands still, or press Not on the mat to hear no more.'
      ];
      return !online ? all : all.map(t => t.replace(/The Scribe/g, 'Your friend').replace(/the Scribe/g, 'your friend').replace('then begin.', 'then press Ready.')).concat('Each of you hears the poem on your own device, and touches are compared by the time they were made there, so a slow connection makes nobody late. A card that nobody takes is read again later.');
    },
    source: 'After the competition regulations of the All Japan Karuta Association. A match there has twenty-five cards each, fifteen minutes to learn where they lie, a voice in place of words on a screen, and a limit on how the cards are set out. The match of ten, the button and the Scribe\'s pace are the hall\'s.',
    init() {
      const n = this.size, all = krtMix(Array.from({ length: 100 }, (_, i) => i)); this.mat = [all.slice(0, n), all.slice(n, 2 * n)]; this.dead = n === 25 ? 50 : n; this.read = [];
      this.ready = [false, false]; this.giver = 0; this.at = -1; this.stage = 'study'; this.poem = -1; this.foe = []; this.fault = [0, 0]; this.send = 0; this.taken = [0, 0]; this.last = null; this.over = null;
    },
    count(pl) { return this.mat[pl].reduce((a, c) => a + (c === null ? 0 : 1), 0); },
    side(card) { return this.mat[0].includes(card) ? 0 : this.mat[1].includes(card) ? 1 : -1; },
    // When the nth syllable of a poem has been read, and how many there are.
    length(p) { return KRT_POEMS[p].syl.reduce((a, l) => a + l.length, 0); },
    moment(p, n) { let t = KRT_START, k = 0; const L = KRT_POEMS[p].syl; for (let i = 0; i < 5; i++) { if (i) t += i === 3 ? KRT_HALF : KRT_LINE; for (let j = 0; j < L[i].length; j++) { t += KRT_BEAT; if (++k >= n) return t; } } return t; },
    heard(p, t) { let n = 0; const all = this.length(p); while (n < all && this.moment(p, n + 1) <= t) n++; return n; },
    half(p) { const L = KRT_POEMS[p].syl; return L[0].length + L[1].length + L[2].length; },
    // How many syllables tell a poem from every other still to be read: fewer as the match goes on.
    decides(p) { const a = KRT_POEMS[p].key, rest = KRT_POEMS.map((x, q) => q).filter(q => q !== p && !this.read.includes(q)); let k = 1; while (k < a.length && rest.some(q => { const b = KRT_POEMS[q].key; for (let j = 0; j < k; j++) if (a[j] !== b[j]) return false; return true; })) k++; return k; },
    // The Scribe's hand for the poem now to be read. Sharp knows them all by their first syllables; Fair knows some; Gentle waits for the closing words.
    reach(p) {
      const level = LEVEL.name, r = Math.random, half = this.moment(p, this.half(p)), full = this.size === 25 ? 1.35 : 1, out = [], where = this.side(p); let t;
      if (level === 'sharp') t = this.moment(p, this.decides(p)) + 420 + r() * 480 + (where === 0 ? 160 : 0);
      else if (level === 'gentle') t = half + KRT_HALF + (3800 + r() * 4200) * full;
      else t = r() < 0.3 ? half + 600 + r() * 1200 : half + KRT_HALF + (2400 + r() * 3000) * full;
      if (this.variant === 'calm') t += 7000 + (level === 'sharp' ? 3000 : 6000) * r();
      if (r() < pick(0.09, 0.05, 0.025)) { // now and then the wrong card: one that begins alike, if there is one
        const wrong = this.mat[0].concat(this.mat[1]).filter(c => c !== null && c !== p && (where < 0 || this.side(c) !== where)), alike = wrong.filter(c => KRT_POEMS[c].key[0] === KRT_POEMS[p].key[0]), from = alike.length ? alike : wrong;
        if (from.length) out.push({ t: Math.round(t * 0.92), card: from[(r() * from.length) | 0] });
      }
      if (where >= 0) out.push({ t: Math.round(t), card: p }); return out;
    },
    // The next poem: any card on the mat, or one of the dead, as likely as each other. known: the poem the server drew.
    draw(known) {
      if (this.order) { this.read = this.order.slice(0, this.at + 1); this.dead = this.order.slice(this.at + 1).filter(p => this.side(p) < 0).length; delete this.order; } // a game saved by 0.99.0
      const live = this.mat[0].concat(this.mat[1]).filter(c => c !== null), k = (Math.random() * (live.length + this.dead)) | 0, out = KRT_POEMS.map((x, i) => i).filter(i => !live.includes(i) && !this.read.includes(i));
      const p = known !== undefined ? known : k < live.length ? live[k] : out[(Math.random() * out.length) | 0];
      if (this.side(p) < 0) this.dead--; this.read.push(p); this.at++; this.poem = p; this.stage = 'read'; this.fault = [0, 0]; this.last = null; this.foe = this.online ? [] : this.reach(p);
    },
    get both() { return this.online && !this.over && this.stage !== 'send'; }, // online: a time when neither waits for the other
    legal(pl) {
      if (this.over || (pl && !this.online)) return [];
      if (this.online && (this.stage === 'study' || this.stage === 'after')) return this.ready[pl] ? [] : [{ pl, kind: 'ready', label: this.stage === 'study' ? 'Ready' : 'Next poem' }];
      if (this.stage === 'study') return [{ pl, kind: 'begin', label: 'Begin the reading' }];
      if (this.stage === 'after') return [{ pl, kind: 'next', label: 'Next poem' }];
      if (this.stage === 'send') return pl !== this.giver ? [] : this.mat[pl].filter(c => c !== null).map(card => ({ pl, kind: 'send', card }));
      return [{ pl, kind: 'pass', label: 'Not on the mat' }].concat(this.mat[0].concat(this.mat[1]).filter(c => c !== null).map(card => ({ pl, kind: 'touch', card, t: 0 })));
    },
    passTurn() { return this.online && this.stage === 'send' ? this.giver : 0; }, result() { return this.over; },
    // A move, with the time it was made. Whatever the Scribe did before then comes first.
    apply(m) {
      if (m.kind === 'begin' || m.kind === 'next') { this.draw(); return {}; }
      if (m.kind === 'ready') { this.ready[m.pl] = true; if (!this.ready[0] || !this.ready[1]) return {}; this.ready = [false, false]; this.draw(m.poem); return { moveFacts: { poem: this.poem } }; }
      if (m.kind === 'race') return this.settled(m);
      if (m.kind === 'send') { this.pass(m.pl, m.card); this.send--; const sent = [{ pl: m.pl, card: m.card }]; return this.settle(sent, this.online ? (m.pl ? 'The Scribe sends a card across.' : 'You send a card across.') : this.send && !this.over ? '' : 'Sent across.'); }
      const p = this.poem, mine = m.kind === 'touch', until = mine ? m.t : m.kind === 'late' ? m.t : Infinity, say = [], acts = [];
      const scribe = lim => { while (this.foe.length && this.foe[0].t <= lim) { const f = this.foe.shift(); acts.push({ pl: 1, card: f.card }); if (f.card === p) return true; this.fault[1]++; say.push('The Scribe touches a wrong card: a fault.'); } return false; };
      const own = this.side(m.card) === 0;
      if (scribe(mine && m.card === p ? until - (own ? KRT_TIE : -KRT_TIE) : until)) return this.end(1, say, acts);
      if (!mine) return m.kind === 'late' ? { note: say.join(' '), acts, followUp: this.legal(0) } : this.end(-1, say, acts);
      acts.push({ pl: 0, card: m.card }); if (m.card === p) return this.end(0, say, acts);
      const live = this.side(p); if (live === this.side(m.card)) { say.push('Not that one, but it is on this side. Go on.'); return { note: say.join(' '), acts, followUp: this.legal(0) }; }
      this.fault[0]++; if (live < 0) { say.push('That poem\'s card was not on the mat: a fault.'); return this.end(-1, say, acts, true); }
      if (this.fault[0] > 1) this.fault[0] = 1; say.push('Wrong side: a fault. The card is still to be taken.'); return { note: say.join(' '), acts, followUp: this.legal(0) };
    },
    /* Online: what two hands did, as far as it is known. rep.acts[pl] are a player's touches { card, t }, rep.upto[pl] the time
     * up to which all they did is known (KRT_NEVER: they will not touch again). Settled, it is the move to play; otherwise
     * whom to ask, and up to when, or nothing yet. */
    judge(rep) {
      const p = this.poem, live = this.side(p), last = [0, 1].map(pl => rep.acts[pl].find(a => a.card === p || live < 0)); let who, t, gap = 0;
      if (last[0] && last[1]) { gap = Math.abs(last[0].t - last[1].t); who = live >= 0 && gap <= KRT_TIE ? live : last[1].t < last[0].t ? 1 : 0; t = Math.max(last[who].t, live >= 0 && gap <= KRT_TIE ? last[1 - who].t : 0); }
      else if (last[0] || last[1]) { who = last[0] ? 0 : 1; t = last[who].t; if (rep.upto[1 - who] < t + KRT_TIE) return { ask: 1 - who, t: t + KRT_TIE }; }
      else if (rep.upto[0] >= KRT_NEVER && rep.upto[1] >= KRT_NEVER) { who = 0; t = KRT_NEVER; }
      else return null;
      const acts = [0, 1].flatMap(pl => rep.acts[pl].filter(a => a.t <= t && (pl === who || a !== last[pl])).map(a => ({ pl, card: a.card, t: a.t }))).sort((a, b) => a.t - b.t);
      return { move: { pl: who, kind: 'race', acts, gap: live >= 0 ? gap : 0 } };
    },
    settled(m) {
      const p = this.poem, live = this.side(p), say = [], hit = m.acts.find(a => a.card === p);
      for (const a of m.acts) if (a.card !== p && (live < 0 || this.side(a.card) !== live) && !this.fault[a.pl]) { this.fault[a.pl] = 1; say.push(`${a.pl ? 'The Scribe touches' : 'You touch'} a card ${live < 0 ? 'when the poem\'s is not on the mat' : 'on the wrong side'}: a fault.`); }
      return this.end(hit ? hit.pl : -1, say, m.acts, live < 0 && say.length > 0, hit ? m.gap : 0);
    },
    pass(from, card) { const a = this.mat[from], b = this.mat[1 - from], k = b.indexOf(null); a[a.indexOf(card)] = null; if (k >= 0) b[k] = card; else b.push(card); },
    // The poem is done: the card goes, and what each side owes the other is set against the rest.
    end(who, say, acts, faulted, gap) {
      const p = this.poem, where = this.side(p), sent = []; let owe = (this.fault[1] - this.fault[0]); // cards you send, less those the Scribe sends
      if (who >= 0) { this.mat[where][this.mat[where].indexOf(p)] = null; this.taken[who]++; if (where !== who) owe += who ? -1 : 1; const near = !gap ? '' : gap <= KRT_TIE ? ' Both hands touched it together, and it lies on that side.' : ` It was ${(gap / 1000).toFixed(2)} seconds in it.`; say.push((who ? `The Scribe takes it${where ? '' : ' from your side'}.` : this.online ? `You take it${where ? ' from the Scribe\'s side' : ''}.` : `Yours${where ? ', from the Scribe\'s side' : ''}!`) + near); }
      else if (where < 0 && !faulted) say.push('Its card was not on the mat.'); else if (where >= 0) { this.read.pop(); say.push('Nobody took it. It will be read again.'); }
      this.last = { p, who, where }; this.giver = this.online && owe < 0 ? 1 : 0; this.send = Math.max(0, Math.min(this.giver ? -owe : owe, this.count(this.giver)));
      if (!this.count(0) || !this.count(1)) this.settleWin();
      for (let k = Math.min(-owe, this.count(1)); k > 0 && !this.over && !this.online; k--) { const card = this.gift(1); this.pass(1, card); sent.push({ pl: 1, card }); if (!this.count(1)) this.settleWin(); }
      if (sent.length) say.push(sent.length > 1 ? `The Scribe sends you ${sent.length} cards.` : 'The Scribe sends you a card.');
      return Object.assign(this.settle(sent, say.join(' ')), { acts, end: true });
    },
    settle(sent, note) {
      if (!this.over && !(this.count(0) && this.count(1))) this.settleWin(); if (this.over) { this.stage = 'over'; return { note, sent }; }
      this.stage = this.send ? 'send' : 'after'; return this.online ? { note, sent } : { note, sent, followUp: this.legal(0) };
    },
    settleWin() { const w = this.count(0) ? 1 : 0; this.send = 0; this.over = { winner: w, text: w ? `The Scribe's side is empty, with ${this.count(0)} of your cards left.` : `Your side is empty, with ${this.count(1)} of the Scribe's cards left.` }; },
    // The card the Scribe parts with: at Sharp, one that takes the most syllables to know.
    gift(pl) { const own = this.mat[pl].filter(c => c !== null); if (LEVEL.name !== 'sharp') return own[(Math.random() * own.length) | 0]; return own.reduce((a, c) => (this.decides(c) > this.decides(a) ? c : a)); },
    get followPrompt() { return this.stage === 'send' ? `Choose a card of yours to send across${this.send > 1 ? ` (${this.send} to go)` : ''}.` : ''; },
    // What a visitor's seat would do: the right card, or the button when it is not there.
    aiPlan(pl) {
      const L = this.legal(pl); if (!L.length) return []; if (this.stage === 'send') { const card = this.gift(0); return [L.find(m => m.card === card)]; } if (this.stage !== 'read') return [L[0]];
      return this.side(this.poem) < 0 ? [L[0]] : [{ pl, kind: 'touch', card: this.poem, t: this.reach(this.poem).pop().t }];
    },
  };
