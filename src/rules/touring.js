  /* --------------------------------------------------------------- Touring
   * The motoring card game of 1906: William Janson Roche's patent (US 836,537, filed 14 August 1906), published by
   * the Wallie Dorr Company of New York and from 1925 by Parker Brothers. The forerunner of Mille Bornes.
   * You (0) against the Scribe (1). The 100 cards of the 1906 pack are numbered 0-99; TR_TYPE gives each its kind. */
  const TR_KINDS = [ // kind, count, as the 1906 pack has them
    ['m1', 20], ['m3', 10], ['m5', 10], ['m10', 12],
    ['collision', 3], ['puncture', 2], ['outofgas', 3],
    ['hauled', 8], ['gasoline', 8], ['go', 15], ['city', 4], ['country', 5],
  ];
  const TR_TYPE = TR_KINDS.flatMap(([k, n]) => Array(n).fill(k));
  const TR_NAME = { m1: '1 Mile', m3: '3 Miles', m5: '5 Miles', m10: '10 Miles', collision: 'Collision', puncture: 'Puncture', outofgas: 'Out of Gasoline', hauled: 'Hauled In', gasoline: 'Gasoline', go: 'Go', city: 'City Limits', country: 'Country' };
  const TR_MILES = { m1: 1, m3: 3, m5: 5, m10: 10 };
  const TR_HOURS = { collision: 1, outofgas: 1, puncture: 2 }; // the delay each costs, as printed on the cards
  const TR_FIX = { collision: 'hauled', outofgas: 'gasoline', puncture: null }; // what must be played before Go
  const TR_LIMIT = { city: 5, country: 10 }; // miles an hour: what an hour's delay costs
  const trKind = c => TR_TYPE[c], trMiles = c => TR_MILES[TR_TYPE[c]] || 0;
  const trName = c => (c < 0 ? 'a card' : TR_NAME[TR_TYPE[c]]);
  const trShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const TR_ORDER = TR_KINDS.map(k => k[0]);
  const TOURING = {
    // cardName labels a card (the hall shows it on hover): "Gasoline card", so that it is never mistaken for the words
    // of a note ("Out of Gasoline", "Hauled In and a Go will start you again").
    id: 'touring', name: 'Touring', dice: false, cardName: c => (c < 0 ? 'a card' : `${TR_NAME[TR_TYPE[c]]} card`), kind: trKind, miles: trMiles, KINDS: TR_KINDS, NAMES: TR_NAME, HOURS: TR_HOURS, LIMIT: TR_LIMIT,
    get first() { return this.toMove === undefined ? 0 : this.toMove; },
    // The patent allows a trip of 100 miles too, but two cars on the 1906 pack's 220 miles of cards use up the small
    // ones before both can finish exactly, so the hall plays the 50.
    target: 50, PACKS: 3, // after the pack has been made anew this many times, the next time ends the trip
    get followPrompt() { return this.prompt0(); },
    rules: [
      'A race by motor car over 50 miles, finishing exactly. Five cards each; each turn, draw a card, then play one or throw one away. The pack: mileage cards of 1, 3, 5 and 10 miles, Go, the delays Collision, Out of Gasoline and Puncture, their remedies Hauled In and Gasoline, and City Limits and Country.',
      'No mileage may be played until you have played a Go. Mileage is added to your trip; no card may take you past the distance, so the last miles must come exactly.',
      'The trip starts within city limits, where the speed limit is 5 miles an hour and 10-mile cards may not be played. Either player may play Country, which opens the road to 10 miles an hour for both, or City Limits to bring the limit back to 5.',
      'Play a delay on the other player while they are moving. It costs them an hour\'s run for every hour it shows (Collision 1 hour, Out of Gasoline 1, Puncture 2): 5 miles an hour in the city, 10 in the country. Their last mileage cards are taken back until at least that many miles are gone.',
      'A delayed car stops. To move again, play the remedy and then a Go: Hauled In after a Collision, Gasoline after Out of Gasoline. A Puncture needs only a Go.',
      'When the pack runs out, a new one is shuffled from the cards thrown away and from the cards under the top of each player\'s Go pile and of the road pile; delays already played stay out. The first to finish the trip exactly wins. If the pack runs out a fourth time, the trip ends there, and the car further along wins.'
    ],
    source: 'The cards and their numbers, the 50-mile trip finished exactly (the patent allows 100 too), Go, the delays, their remedies and the speed limits, after William Janson Roche\'s patent of 1906 (US 836,537) and Wikipedia\'s account of the 1906 pack. The patent does not say how the cards are dealt or drawn: the hand of five, one draw and one card a turn, the delay played only on a moving car and the new pack from the discards and the cards under the top of the Go and road piles are taken from Parker Brothers\' later rules. The patent deducts the miles of a delay from the score; here the delayed player\'s last mileage cards are taken back until that many miles are gone, as a delay is often described ("an hour\'s worth of mileage cards" an hour). A card that would overrun the distance may not be played; the patent says it forfeits the score. That a delay once played stays out of the new pack, and that the trip ends when the pack runs out a fourth time, are the hall\'s rules, so that every game finishes.',
    init() { this.over = null; this.decided = null; this.dealer = 1; this.handNo = 0; this.deal(); },
    deal() {
      const d = trShuffle(Array.from({ length: 100 }, (_, i) => i));
      this.dealer = 1 - this.dealer; this.handNo++;
      this.hands = [[], []]; for (let k = 0; k < 5; k++) { this.hands[1 - this.dealer].push(d.pop()); this.hands[this.dealer].push(d.pop()); }
      this.stock = d; this.pile = [];
      this.trip = [[], []]; // each player's mileage cards, in the order played
      this.battle = [[], []]; // each player's Go, delay and remedy cards: the top one says how the car stands
      this.roadPile = []; // City Limits and Country cards played: the top one says where both cars are
      this.need = ['go', 'go']; // what each car must play to move: 'go', 'hauled' or 'gasoline' (then Go), or null when moving
      this.notes = []; this.discarding = false; this.drawn = null; this.packs = 0;
      this.toMove = 1 - this.dealer; this.draw(this.toMove, []);
      this.sort(0); this.sort(1);
    },
    sort(p) { this.hands[p].sort((a, b) => (a < 0 || b < 0) ? a - b : TR_ORDER.indexOf(trKind(a)) - TR_ORDER.indexOf(trKind(b)) || a - b); },
    get road() { const t = this.roadPile[this.roadPile.length - 1]; return t !== undefined && trKind(t) === 'country' ? 'country' : 'city'; },
    total(p) { return this.trip[p].reduce((t, c) => t + trMiles(c), 0); },
    who(p) { return p === 0 ? 'You' : 'The Scribe'; },
    v(p, a, b) { return p === 0 ? a : b; },
    // The top of the pack to a player's hand. When the pack is empty, a new one is shuffled from the discards and
    // from the cards under the top of each car's Go pile and of the road pile (the top cards stay, saying how
    // each car and the road stand).
    draw(p, events) {
      if (!this.stock.length) {
        const under = a => { // the cards under the top, but not delays: a delay played is spent, and stays where it lies
          const keep = a.slice(0, -1).filter(c => TR_HOURS[trKind(c)]), out = a.slice(0, -1).filter(c => !TR_HOURS[trKind(c)]);
          a.splice(0, a.length - 1, ...keep); return out;
        };
        const back = this.pile.concat(under(this.battle[0]), under(this.battle[1]), under(this.roadPile));
        this.pile = [];
        if (!back.length || ++this.packs > this.PACKS) { this.stock = back; this.drawn = null; return this.outOfCards(); }
        this.stock = trShuffle(back); events.push({ type: 'reshuffle' });
      }
      const c = this.stock.pop(); this.hands[p].push(c); this.sort(p); this.drawn = c;
      events.push({ type: 'draw', seat: p, card: c });
    },
    // The pack has run out once too often: the trip ends, and the car further along wins (level: a draw).
    outOfCards() {
      const a = this.total(0), b = this.total(1), w = a > b ? 0 : b > a ? 1 : null;
      this.over = { winner: w === null ? 2 : w, title: w === null ? 'A draw' : w ? 'The Scribe wins' : 'You win', text: `The pack has run out for the fourth time, so the trip ends: you ${a} miles, the Scribe ${b}.` };
    },
    // Can player p play card c, and where does it go?
    playable(p, c) {
      const k = trKind(c), o = 1 - p, need = this.need[p];
      if (TR_MILES[k]) return need === null && (k !== 'm10' || this.road === 'country') && this.total(p) + TR_MILES[k] <= this.target;
      if (k === 'go') return need === 'go';
      if (k === 'hauled' || k === 'gasoline') return need === k;
      if (TR_HOURS[k]) return this.need[o] === null;
      if (k === 'country') return this.road === 'city';
      if (k === 'city') return this.road === 'country';
      return false;
    },
    prompt0(p = 0) {
      if (this.over) return '';
      const need = this.need[p], road = this.road === 'city' ? 'within city limits (5 miles an hour)' : 'in the country (10 miles an hour)';
      const left = this.target - this.total(p);
      if (this.discarding) return 'Click the card to throw away.';
      const how = need === 'go' ? 'You need a Go to move.' : need === 'hauled' ? 'You need Hauled In, then a Go.' : need === 'gasoline' ? 'You need Gasoline, then a Go.' : `${left} mile${left === 1 ? '' : 's'} to go.`;
      const can = this.hands[p].some(c => c >= 0 && this.playable(p, c));
      return `${how} The road is ${road}. ${can ? 'Click a card that glows to play it, or throw one away.' : 'Nothing in your hand can be played: click a card to throw it away.'}`;
    },
    legal(pl) {
      if (this.over) return [];
      if ((this.toMove === 0) !== (pl === 0)) return [];
      const p = this.toMove, h = this.hands[p], out = [];
      if (this.discarding) { h.forEach(card => out.push({ pl, kind: 'discard', card })); out.push({ pl, kind: 'undiscard', label: 'Don\'t throw away' }); return out; }
      const ok = h.filter(c => this.playable(p, c));
      if (!ok.length) return h.map(card => ({ pl, kind: 'discard', card }));
      ok.forEach(card => out.push({ pl, kind: 'play', card }));
      out.push({ pl, kind: 'discardmode', label: 'Throw a card away' });
      return out;
    },
    apply(m) {
      const p = this.toMove, o = 1 - p, events = [];
      if (m.kind === 'discardmode') { this.discarding = true; return { note: '', events }; }
      if (m.kind === 'undiscard') { this.discarding = false; return { note: '', events }; }
      const c = m.card, h = this.hands[p], k = trKind(c); h.splice(h.indexOf(c), 1);
      this.discarding = false; this.drawn = null;
      let note;
      if (m.kind === 'discard') {
        this.pile.push(c); events.push({ type: 'discard', seat: p, card: c });
        note = `${this.who(p)} ${this.v(p, 'throw', 'throws')} away ${/^[AEIOU]/.test(trName(c)) ? 'an' : 'a'} ${trName(c)}.`;
      } else if (TR_MILES[k]) {
        this.trip[p].push(c); events.push({ type: 'miles', seat: p, card: c });
        note = `${this.who(p)} ${this.v(p, 'drive', 'drives')} ${TR_MILES[k]} mile${TR_MILES[k] > 1 ? 's' : ''}: ${this.total(p)} of ${this.target}.`;
        if (this.total(p) === this.target) {
          this.over = { winner: p === 0 ? 0 : 1, title: p ? 'The Scribe wins' : 'You win', text: `${p ? 'The Scribe finishes' : 'You finish'} the ${this.target}-mile trip exactly; ${p ? 'you had' : 'the Scribe had'} ${this.total(o)} miles.` };
          return { note, events };
        }
      } else if (k === 'go' || k === 'hauled' || k === 'gasoline') {
        this.battle[p].push(c); this.need[p] = k === 'go' ? null : 'go'; events.push({ type: 'battle', seat: p, card: c });
        note = k === 'go' ? `${this.who(p)} ${this.v(p, 'play', 'plays')} Go${this.trip[p].length || this.battle[p].length > 1 ? ' and ' + this.v(p, 'are', 'is') + ' moving again' : ''}.` : `${this.who(p)} ${this.v(p, 'play', 'plays')} ${TR_NAME[k]}; now a Go.`;
      } else if (TR_HOURS[k]) {
        // A delay on the other car: it stops, and loses an hour's run for each hour, at the speed limit in force.
        const pen = TR_HOURS[k] * TR_LIMIT[this.road], back = [];
        let lost = 0; while (lost < pen && this.trip[o].length) { const x = this.trip[o].pop(); lost += trMiles(x); back.push(x); this.pile.push(x); }
        this.battle[o].push(c); this.need[o] = TR_FIX[k] || 'go';
        events.push({ type: 'delay', seat: p, on: o, card: c, back });
        const hrs = `${TR_HOURS[k]} hour${TR_HOURS[k] > 1 ? 's' : ''}`;
        note = `${this.who(p)} ${this.v(p, 'play', 'plays')} ${TR_NAME[k]} on ${o ? 'the Scribe' : 'you'}: a delay of ${hrs} at ${TR_LIMIT[this.road]} miles an hour, ${pen} miles${lost ? `; ${lost} taken back, leaving ${this.total(o)}` : ', but there were none to lose'}. ${TR_FIX[k] ? `${TR_NAME[TR_FIX[k]]} and a Go` : 'A Go'} will start ${o ? 'it' : 'you'} again.`;
      } else {
        this.roadPile.push(c); events.push({ type: 'road', seat: p, card: c });
        note = k === 'country' ? `${this.who(p)} ${this.v(p, 'play', 'plays')} Country: both cars are out of the city, at 10 miles an hour.` : `${this.who(p)} ${this.v(p, 'play', 'plays')} City Limits: both cars are back to 5 miles an hour.`;
      }
      this.toMove = o; this.draw(o, events);
      if (this.over) note += ' ' + this.over.text;
      return { note, events };
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe. It gets moving again first (Go, or the remedy that lets it play one); it finishes the trip when a
     * card makes the distance exactly; it plays a delay when it hurts: you near the finish, or with miles to lose at
     * the speed limit in force (a Puncture first). It opens the road with Country when it holds 10s, and closes it
     * with City Limits when you are ahead. It drives the longest card that still leaves a finish its hand can make
     * exactly, and throws away what it cannot use: road cards it does not want, mileage too long for what is left,
     * spare remedies. Gentle plays half its turns carelessly. Sharp plays as Fair: with one card a turn and the draw
     * blind, the cards decide most of it. */
    worth(p, c, hand) { // how much a card is worth keeping
      const k = trKind(c), left = this.target - this.total(p), same = hand.filter(x => trKind(x) === k).length;
      if (TR_MILES[k]) return TR_MILES[k] > left ? -5 : TR_MILES[k] + (k === 'm10' && this.road === 'city' ? -3 : 0);
      if (k === 'go') return same > 1 ? 4 : 12;
      if (k === 'hauled' || k === 'gasoline') return this.need[p] === k ? 20 : same > 1 ? 1 : 7;
      if (TR_HOURS[k]) return 9 + TR_HOURS[k];
      return k === 'country' ? (hand.some(x => trKind(x) === 'm10') ? 3 : 1) : 2;
    },
    // Can the miles left be made exactly from these cards (a subset of them)?
    reach(left, cards) {
      const ok = new Set([0]);
      for (const c of cards) { const m = trMiles(c); if (!m) continue; for (const v of [...ok]) if (v + m <= left) ok.add(v + m); }
      return ok.has(left);
    },
    aiPlan() {
      const p = this.toMove, o = 1 - p, h = this.hands[p], gentle = LEVEL.name === 'gentle';
      if (this.discarding) return [{ pl: p, kind: 'undiscard' }];
      const ok = h.filter(c => this.playable(p, c)), find = f => ok.find(c => f(trKind(c), c));
      const pick = c => [{ pl: p, kind: 'play', card: c }];
      const toss = c => (ok.length ? [{ pl: p, kind: 'discardmode' }, { pl: p, kind: 'discard', card: c }] : [{ pl: p, kind: 'discard', card: c }]);
      // Gentle drives carelessly: half the time it plays whatever it can, or throws a card away at random.
      if (gentle && Math.random() < 0.5) return ok.length ? pick(ok[(Math.random() * ok.length) | 0]) : toss(h[(Math.random() * h.length) | 0]);
      const left = this.target - this.total(p), oLeft = this.target - this.total(o);
      let c = find(k => k === 'go' || k === 'hauled' || k === 'gasoline'); if (c !== undefined) return pick(c);
      c = find(k => TR_MILES[k] === left); if (c !== undefined) return pick(c);
      // A delay when it hurts: the other car close to the finish, or with miles to lose at the speed limit in force.
      const delays = ok.filter(x => TR_HOURS[trKind(x)]).sort((a, b) => TR_HOURS[trKind(b)] - TR_HOURS[trKind(a)]);
      if (delays.length && (oLeft <= 15 || this.total(o) >= TR_HOURS[trKind(delays[0])] * TR_LIMIT[this.road] || delays.length > 1)) return pick(delays[0]);
      if (this.need[p] === null) {
        c = find(k => k === 'country'); if (c !== undefined && h.some(x => trKind(x) === 'm10') && left >= 10) return pick(c);
        c = find(k => k === 'city'); if (c !== undefined && this.need[o] === null && oLeft < left) return pick(c);
      }
      // Mileage: the longest card that leaves a finish the hand can still make exactly, or else the longest.
      const miles = ok.filter(x => TR_MILES[trKind(x)]).sort((a, b) => trMiles(b) - trMiles(a));
      if (miles.length) {
        const rest = x => h.filter(y => y !== x), good = miles.find(x => this.reach(left - trMiles(x), rest(x)));
        const safe = miles.find(x => left - trMiles(x) >= 10); // far from the finish, exactness can wait
        return pick(good !== undefined ? good : safe !== undefined ? safe : miles[miles.length - 1]);
      }
      if (delays.length) return pick(delays[0]);
      // Nothing worth playing: throw away the card least worth keeping.
      return toss(h.reduce((x, y) => (this.worth(p, y, h) < this.worth(p, x, h) ? y : x)));
    },
  };
