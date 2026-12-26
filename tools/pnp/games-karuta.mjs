// Print and play: Karuta, the hundred poems: a hundred cards to take, and a hundred to read from. The words are the rules' own.
import { createRequire } from 'node:module';
import { text, f, INK, WASH } from './draw.mjs';
const P = createRequire(import.meta.url)('../../js/rules.js').karuta.POEMS, W = 44, H = 55, GREEN = '#2f5a3c', GOLD = '#8a6a22';
const JA = '"Noto Serif CJK JP","Noto Serif JP",serif';
const columns = (s, right, top, per, size, gap) => [...s].map((ch, k) => text(right - size / 2 - ((k / per) | 0) * gap, top + size / 2 + (k % per) * size * 1.08, ch, size, { family: JA })).join('');
const wrap = (words, n) => { const out = []; let l = ''; for (const w of words.split(' ')) { if (l && (l + ' ' + w).length > n) { out.push(l); l = w; } else l = l ? l + ' ' + w : w; } if (l) out.push(l); return out; };
const frame = col => `<rect x="0.2" y="0.2" width="${W - 0.4}" height="${H - 0.4}" fill="none" stroke="#9a8a76" stroke-width="0.2" stroke-dasharray="1 0.8"/><rect x="1.6" y="1.6" width="${W - 3.2}" height="${H - 3.2}" fill="${WASH}" stroke="${col}" stroke-width="1.1"/>`;
const take = (p, i) => frame(GREEN) + columns(p.low, W - 5, 3.6, 5, 7.1, 11.6) + [p.read[3], p.read[4]].map((t, k) => text(W / 2, H - 9 + k * 3.5, t, Math.min(3.1, 74 / t.length), { weight: 600 })).join('') + text(W - 3.4, H - 3, String(i + 1), 1.7, { anchor: 'end', fill: GREEN });
const read = (p, i) => {
  const lines = [[0, 1, 2], [3, 4]].flatMap((g, part) => wrap(g.map(k => p.read[k]).join(' '), 23).map(t => [t, part])), says = wrap(p.says, 34); let y = 25.9;
  const o = [frame(GOLD), text(4, 5, String(i + 1), 3, { anchor: 'start', fill: GOLD, weight: 700 }), columns(p.up, W - 4.2, 3.8, 6, 3.3, 4.1), columns(p.low, W - (p.up.length > 18 ? 21.6 : 18.4), 3.8, 6, 3.3, 4.1)];
  for (const [t, part] of lines) { o.push(text(W / 2, y, t, 2.75, { weight: part ? 700 : 500, fill: part ? '#7a2a14' : INK })); y += 3.05; } y += 0.3;
  // A long poem is set a little tighter.
  const lead = Math.min(2.5, (H - 6.2 - y) / Math.max(1, says.length - 1)); for (const t of says) { o.push(text(W / 2, y, t, Math.min(2.05, lead * 0.86))); y += lead; } o.push(text(W / 2, H - 3.4, p.poet, Math.min(2.1, 58 / p.poet.length), { fill: GOLD, weight: 600 })); return o.join('');
};
export const GAMES = {
  karuta: {
    players: 'For two players and a reader',
    pieces: () => [{ label: 'The cards to take: 100, each with a poem\'s closing words', w: W, h: H, items: P.map(take) }, { label: 'The reader\'s cards: 100, each with a whole poem', w: W, h: H, items: P.map(read) }],
    needs: ['A third person to read (or take it in turns)', 'Card or thick paper, for the green cards at least'],
    rules: [
      'Mix the green cards face down and take twenty-five each, or ten for a short match. Lay them face up before you, facing you, in three rows, with a small gap between the two sides. The rest are put away, but their poems are still read.',
      'Take a quarter of an hour, or as long as you agree, to learn where the cards lie.',
      'The reader mixes the gold cards and reads them out one at a time, pausing after the third line. Whoever first touches the card with the closing words, on either side, takes it off the mat. If you do not know the poem, listen for the closing words.',
      'Take a card from the other side and you send one of yours across. Touch a card on the wrong side, or any card when the poem\'s card is not on the mat, and the other player sends you one. A wrong card on the right side costs nothing. If you both have cards to send, they cancel out.',
      'If you touch the card together, it goes to the player whose side it is on.',
      'The first with no cards left wins.',
      'With more people: spread all hundred green cards on the floor, and everyone takes what they can. The most cards wins.',
    ],
  },
};
