/* A room: two people (or, at a table for three or four, up to four) and the game between them, as a Durable
 * Object named by the room's code.
 *
 * A room is opened in one of two ways. From a table (the Opponent row's Online), it is that table's room: the
 * game begins when the friend joins, and Play again starts another of the same. From the Games Desk, it is a
 * room with no game yet: either player suggests one (or a saved game to carry on), the other accepts or
 * declines, and once a game is over, or whenever they like, they can suggest the next.
 *
 * The room holds the referee (referee.mjs), which holds the game. Players connect by WebSocket; the room
 * uses Cloudflare's hibernation API, so a room whose players are thinking costs nothing, and it keeps the
 * referee in its own storage after every action, so it wakes with the game where it was. Each seat has a
 * token, given when the seat is taken and kept by that player's browser, so the same player can come back
 * after a lost connection and nobody else can take their seat.
 *
 * Room seats and game seats: seat 0 is the player who opened the room, and the friends who join take seats 1, 2
 * and 3 in turn. At a table for three or four, the host chooses how many people play when opening the room
 * (settings.players), and the game begins once they have all joined; the Scribe plays the other seats, on the
 * server (referee.mjs). Each room seat has a game seat (meta.seatMap): in a desk room, the one who suggested
 * the game takes its first seat, and a saved game puts each player back in the seat they had. Every message
 * about the game is in game seats, and the page is told which is its own (snapshot.you).
 *
 * Every state a player is sent is that seat's view (Referee.snapshotFor, eventsFor): at a card table, the other
 * hand, the stock and anything else face down are sent as card backs, never as the cards (docs/online.md).
 *
 * Messages from a player:  { t: 'throw' } { t: 'choose', i } { t: 'pass' } { t: 'again' } { t: 'leave' } { t: 'sync' }
 *                          { t: 'propose', game, variant, toggles } or { t: 'propose', save } { t: 'answer', yes } { t: 'withdraw' }
 *                          { t: 'save' } { t: 'chat', text } and 'ping'
 * Messages to a player:    welcome, snapshot, events, proposal, saved, chat, presence, error, full, gone, replaced, left
 *                          (see docs/online.md)
 *
 * Chat: a player's short message goes to everyone in the room, themselves included, as { t: 'chat', msg } with
 * msg { id, seat, gameSeat, text, at }. The room keeps the last few (meta.chat) so a player who comes back sees
 * them in welcome. Text is plain: the server strips control characters, folds runs of spaces and cuts it to
 * CHAT_LEN; pages show it as text, never as markup. */
import { DurableObject } from 'cloudflare:workers';
import R from '../js/rules.js';
import { Referee, ONLINE, cleanSettings } from './referee.mjs';
import { seal, unseal, newKey, keyFromBase64 } from './seal.mjs';

const HOUR = 3600 * 1000;
const WAIT_FOR_FRIEND = 24 * HOUR; // an unused room, or one both players have left, is cleared after a day
const MAX_MSG = 2000, MAX_SAVE_MSG = 200000; // a saved game's sealed text is at most about 40 KB
const SAVE_VERSION = 1;
const CHAT_LEN = 300, CHAT_KEEP = 30;           // a chat message's longest, and how many the room keeps
const CHAT_GAP = 600, CHAT_BURST = 12, CHAT_WINDOW = 30000; // at most one every 0.6 s, and 12 in any 30 s
// A chat message as the room keeps it: plain text on one line or a few, with no control characters.
export function cleanChat(text) {
  if (typeof text !== 'string') return '';
  let t = text.normalize('NFC').replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, '')
    .replace(/[ \t\u00A0]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  const chars = Array.from(t); // never cut a character in two
  if (chars.length > CHAT_LEN) t = chars.slice(0, CHAT_LEN).join('').trimEnd();
  return t;
}
const randomToken = () => { const a = new Uint8Array(18); crypto.getRandomValues(a); return btoa(String.fromCharCode(...a)).replace(/[+/=]/g, ''); };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

// The key that seals saved games: the SAVE_KEY secret, or the server's own, kept by the "keys" object.
let sealKey = null;
async function keyFor(env) {
  if (sealKey) return sealKey;
  if (env.SAVE_KEY) return (sealKey = keyFromBase64(env.SAVE_KEY));
  const r = await env.ROOMS.get(env.ROOMS.idFromName('__keys')).fetch('https://room/key');
  return (sealKey = new Uint8Array(await r.arrayBuffer()));
}

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.meta = undefined; this.ref = undefined;
    // A bare "ping" is answered without waking the room, so keeping a connection alive is free.
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  async load() {
    if (this.meta !== undefined) return;
    this.meta = (await this.ctx.storage.get('meta')) || null;
    const p = await this.ctx.storage.get('ref');
    this.ref = p ? Referee.unpack(R, p) : null;
  }
  async saveMeta() { this.meta.touched = Date.now(); await this.ctx.storage.put('meta', this.meta); }
  async saveRef() { await this.ctx.storage.put('ref', this.ref ? this.ref.pack() : null); }
  sockets(seat) { return this.ctx.getWebSockets(seat === undefined ? undefined : 'seat' + seat); }
  send(ws, msg) { try { ws.send(JSON.stringify(msg)); } catch (e) { /* closed */ } }
  sendTo(seat, msg) { for (const ws of this.sockets(seat)) this.send(ws, msg); }
  online(seat) { return this.sockets(seat).length > 0; }
  // The room's other seats, and whether every seat has been taken.
  others(seat) { return this.meta.tokens.map((t, i) => i).filter(i => i !== seat); }
  full() { return this.meta.tokens.every(Boolean); }
  sendOthers(seat, msg) { for (const s of this.others(seat)) this.sendTo(s, msg); }
  everyone() { return this.meta.tokens.map((t, i) => i); }

  // A room seat's seat in the game (rooms from before seatMap kept flip, for two).
  gs(seat) { const m = this.meta.seatMap; return m ? m[seat] : this.meta.flip ? 1 - seat : seat; }
  // Who sits where: each room seat's game seat, given the game's seats for people (ref.seats) and the room seat
  // that takes the first of them (the one who suggested the game, or brought a saved game back to its seat).
  mapSeats(first) {
    const seats = this.ref.seats;
    if (seats.length !== this.meta.tokens.length) return seats.slice(); // a table's room: in the order joined
    const order = [first].concat(this.everyone().filter(s => s !== first));
    const map = []; order.forEach((s, k) => { map[s] = seats[k]; });
    return map;
  }
  // What one seat is shown of the game: the referee's view for that seat (the other hand face down).
  snapshotFor(seat) { const s = this.ref.snapshotFor(this.gs(seat)); s.you = this.gs(seat); return s; }
  eventsFor(seat, events) { return this.ref.eventsFor(this.gs(seat), events); }
  broadcast(events) { for (const seat of this.everyone()) { const mine = this.eventsFor(seat, events); if (mine.length) this.sendTo(seat, { t: 'events', events: mine }); } }
  // The suggestion on the table, as the players see it: who made it (room seat), the game and its settings,
  // and for a saved game, when it was saved and how far it had got.
  proposalView() { const p = this.meta.proposal; return p ? { by: p.by, game: p.game, settings: p.settings, resume: p.resume || null } : null; }
  sendProposal(extra) { for (const s of this.everyone()) this.sendTo(s, Object.assign({ t: 'proposal', proposal: this.proposalView() }, extra)); }

  // A game begins: a new one, or a saved one where it was. first: the room seat that takes the game's first
  // seat for people.
  async begin(game, settings, first, packed) {
    let events;
    if (packed) { this.ref = Referee.unpack(R, packed).rewind(); events = []; } else { this.ref = new Referee(R, game, settings); events = this.ref.start(); }
    Object.assign(this.meta, { game, settings: this.ref.settings, first, proposal: null, flip: false });
    this.meta.seatMap = this.mapSeats(first);
    await this.ctx.storage.delete('pending');
    await this.saveRef(); await this.saveMeta();
    for (const s of this.everyone()) this.sendTo(s, { t: 'snapshot', snap: this.snapshotFor(s), events: this.eventsFor(s, events), fresh: true, resumed: !!packed });
  }

  async fetch(req) {
    const url = new URL(req.url);
    // The server's own key for sealing saved games (only ever asked for by a room, under the name "__keys").
    if (url.pathname === '/key') {
      let k = await this.ctx.storage.get('sealKey');
      if (!k) { k = newKey(); await this.ctx.storage.put('sealKey', k); }
      return new Response(k);
    }
    await this.load();
    if (url.pathname === '/create') {
      if (this.meta) return json({ error: 'taken' }, 409);
      const { code, game, settings } = await req.json();
      let players = 2;
      if (game !== null) {
        try { players = new Referee(R, game, settings).seats.length; } catch (e) { return json({ error: 'That table cannot be played online.' }, 400); }
      }
      const tokens = Array.from({ length: players }, (_, i) => (i ? null : randomToken()));
      this.meta = { code, game, settings, lobby: game === null, flip: false, proposal: null, tokens, created: Date.now(), left: tokens.map(() => false) };
      await this.saveMeta();
      await this.ctx.storage.setAlarm(Date.now() + WAIT_FOR_FRIEND);
      return json({ code, token: this.meta.tokens[0], seat: 0, game, settings, lobby: this.meta.lobby, players });
    }

    // A player connecting.
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    const token = url.searchParams.get('token') || '';
    if (!this.meta) {
      this.ctx.acceptWebSocket(server, ['gone']); this.send(server, { t: 'gone' }); server.close(4404, 'gone');
      return new Response(null, { status: 101, webSocket: client });
    }
    let seat = token ? this.meta.tokens.indexOf(token) : -1;
    if (seat < 0) {
      seat = this.meta.tokens.indexOf(null);
      if (seat >= 0) { this.meta.tokens[seat] = randomToken(); await this.saveMeta(); }
      else { this.ctx.acceptWebSocket(server, ['full']); this.send(server, { t: 'full' }); server.close(4409, 'full'); return new Response(null, { status: 101, webSocket: client }); }
    }
    for (const old of this.sockets(seat)) { this.send(old, { t: 'replaced' }); try { old.close(4000, 'replaced'); } catch (e) { /* gone */ } }
    this.ctx.acceptWebSocket(server, ['seat' + seat]);
    server.serializeAttachment({ seat });
    this.meta.left[seat] = false; await this.saveMeta();
    this.send(server, Object.assign({ t: 'welcome', seat, token: this.meta.tokens[seat], code: this.meta.code, game: this.meta.game, settings: this.meta.settings, lobby: !!this.meta.lobby,
      opponent: this.others(seat).some(s => this.online(s)), friendJoined: this.full(), playing: !!this.ref && this.ref.phase !== 'over', proposal: this.proposalView(), chat: this.meta.chat || [] }, this.roster()));
    this.sendOthers(seat, Object.assign({ t: 'presence', seat, gameSeat: this.ref ? this.gs(seat) : null, online: true }, this.roster()));
    if (!this.ref && this.full() && !this.meta.lobby) await this.begin(this.meta.game, this.meta.settings, 0); // a table's room: the game begins
    else if (this.ref) this.send(server, { t: 'snapshot', snap: this.snapshotFor(seat) }); // the game as it is (the page decides whether to sit down)
    await this.ctx.storage.setAlarm(Date.now() + WAIT_FOR_FRIEND);
    return new Response(null, { status: 101, webSocket: client });
  }

  // Who is in the room: how many seats, which are taken, and which are here now (for three or four).
  roster() { return { players: this.meta.tokens.length, joined: this.meta.tokens.filter(Boolean).length, here: this.meta.tokens.map((t, i) => !!t && this.online(i)) }; }

  async webSocketMessage(ws, raw) {
    await this.load();
    const att = ws.deserializeAttachment(); if (!att || !this.meta) return;
    const seat = att.seat;
    if (typeof raw !== 'string' || raw.length > MAX_SAVE_MSG) return;
    let msg; try { msg = JSON.parse(raw); } catch (e) { return; }
    if (!msg || typeof msg !== 'object' || (msg.t !== 'propose' && raw.length > MAX_MSG)) return;
    const refuse = text => this.send(ws, { t: 'error', msg: text });
    // A chat message, to everyone in the room (the one who sent it too, so every page shows the same).
    if (msg.t === 'chat') {
      const text = cleanChat(msg.text);
      if (!text) return;
      const now = Date.now(), times = (att.chat || []).filter(x => now - x < CHAT_WINDOW);
      if (times.length && now - times[times.length - 1] < CHAT_GAP) return this.send(ws, { t: 'error', about: 'chat', msg: 'Slow down a little: one message at a time' });
      if (times.length >= CHAT_BURST) return this.send(ws, { t: 'error', about: 'chat', msg: 'That is a lot of messages. Wait a few seconds before sending another' });
      times.push(now); ws.serializeAttachment(Object.assign(att, { chat: times }));
      const chat = this.meta.chat || (this.meta.chat = []);
      const m = { id: (chat.length ? chat[chat.length - 1].id : 0) + 1, seat, gameSeat: this.ref ? this.gs(seat) : null, text, at: now };
      chat.push(m); if (chat.length > CHAT_KEEP) chat.splice(0, chat.length - CHAT_KEEP);
      await this.saveMeta();
      for (const s of this.everyone()) this.sendTo(s, { t: 'chat', msg: m });
      return;
    }
    if (msg.t === 'leave') { this.meta.left[seat] = true; await this.saveMeta(); this.sendOthers(seat, { t: 'left', seat, gameSeat: this.ref ? this.gs(seat) : null }); try { ws.close(1000, 'left'); } catch (e) { /* gone */ } return; }

    // The game as it is, for a page coming back to the table (or the room's suggestion, when there is no game).
    if (msg.t === 'sync') {
      if (this.ref) this.send(ws, { t: 'snapshot', snap: this.snapshotFor(seat) });
      else this.send(ws, { t: 'proposal', proposal: this.proposalView() });
      return;
    }

    // Suggesting a game: a new one at a table and its settings, or a saved game (its sealed text).
    if (msg.t === 'propose') {
      if (!this.meta.lobby) return refuse('This room is for one table. Open a room at the Games Desk to choose games together');
      let proposal;
      if (msg.save !== undefined) {
        let d;
        try { d = await unseal(await keyFor(this.env), msg.save); } catch (e) { return refuse('That file is not a saved game from these Archives, or it has been changed'); }
        let ref;
        try {
          if (!d || d.v !== SAVE_VERSION || !d.ref || !ONLINE.has(d.ref.id)) throw new Error('old');
          ref = Referee.unpack(R, d.ref);
        } catch (e) { return refuse('That saved game cannot be carried on here'); }
        if (ref.phase === 'over') return refuse('That game was already over');
        if (ref.seats.length !== 2) return refuse(`That game had ${ref.seats.length} players. A desk room seats two: open a room at its table instead`);
        await this.ctx.storage.put('pending', d.ref);
        proposal = { by: seat, game: ref.id, settings: ref.settings, seatWanted: ref.seats.includes(d.seat) ? d.seat : ref.seats[0], resume: { saved: String(d.at || ''), turns: ref.turns | 0 } };
      } else {
        if (!ONLINE.has(msg.game)) return refuse('That table cannot be played online');
        const settings = Object.assign(cleanSettings(msg), { players: 2 }); // a desk room seats two; the Scribe plays any other seats
        try { new Referee(R, msg.game, settings); } catch (e) { return refuse('That table cannot be played online'); }
        proposal = { by: seat, game: msg.game, settings };
      }
      this.meta.proposal = proposal; await this.saveMeta();
      this.sendProposal();
      return;
    }
    if (msg.t === 'withdraw') {
      const p = this.meta.proposal;
      if (!p || p.by !== seat) return;
      this.meta.proposal = null; await this.saveMeta(); await this.ctx.storage.delete('pending');
      this.sendProposal({ withdrawn: seat });
      return;
    }
    // Accepting or declining the other player's suggestion. The one who suggested a new game moves first; a
    // saved game puts the one who brought it back in the seat they had.
    if (msg.t === 'answer') {
      const p = this.meta.proposal;
      if (!p || p.by === seat) return refuse('There is no suggestion to answer');
      if (!msg.yes) { this.meta.proposal = null; await this.saveMeta(); await this.ctx.storage.delete('pending'); this.sendProposal({ declined: seat }); return; }
      if (p.resume) {
        const packed = await this.ctx.storage.get('pending');
        if (!packed) { this.meta.proposal = null; await this.saveMeta(); this.sendProposal(); return refuse('That saved game is no longer here. Ask your friend to upload it again'); }
        const seats = Referee.unpack(R, packed).seats; // the one who brought it back sits where they were
        await this.begin(p.game, p.settings, p.seatWanted === seats[0] ? p.by : 1 - p.by, packed);
      } else await this.begin(p.game, p.settings, p.by);
      return;
    }

    if (!this.ref) return refuse(this.meta.lobby ? 'No game has been chosen yet' : this.meta.tokens.length > 2 ? 'Not everyone has joined yet' : 'Your friend has not joined yet');
    // The game so far, sealed into a file for this player to keep.
    if (msg.t === 'save') {
      if (this.ref.phase === 'over') return refuse('The game is over: there is nothing to save');
      const at = new Date().toISOString();
      try {
        const sealed = await seal(await keyFor(this.env), { v: SAVE_VERSION, at, seat: this.gs(seat), ref: this.ref.pack() });
        this.send(ws, { t: 'saved', game: this.ref.id, settings: this.ref.settings, at, seat: this.gs(seat), turns: this.ref.turns, sealed });
      } catch (e) { refuse('The game could not be saved just now. Try again in a moment'); }
      return;
    }
    let events;
    try {
      const me = this.gs(seat);
      if (msg.t === 'throw') events = this.ref.throw(me);
      else if (msg.t === 'choose') events = this.ref.choose(me, msg.i | 0, false, msg.aim);
      else if (msg.t === 'pass') events = this.ref.choose(me, 0, true);
      else if (msg.t === 'again') {
        if (this.ref.phase !== 'over') throw new Error('the game is still going');
        await this.begin(this.meta.game, this.meta.settings, this.meta.first ?? (this.meta.flip ? 1 : 0));
        return;
      } else return;
    } catch (e) {
      // Out of turn, or a move that was not offered: say so, and send the game as it is, in case the page drifted.
      this.send(ws, { t: 'error', msg: String(e && e.message || e) });
      this.send(ws, { t: 'snapshot', snap: this.snapshotFor(seat) });
      return;
    }
    await this.saveRef(); await this.saveMeta();
    this.broadcast(events);
  }

  async webSocketClose(ws) {
    const att = ws.deserializeAttachment();
    if (!att) return;
    await this.load();
    if (!this.sockets(att.seat).some(x => x !== ws && x.readyState === 1)) this.sendOthers(att.seat, Object.assign({ t: 'presence', seat: att.seat, gameSeat: this.ref ? this.gs(att.seat) : null, online: false }, this.roster()));
  }
  async webSocketError(ws) { return this.webSocketClose(ws); }

  // A room nobody has used for a day is cleared, game and all.
  async alarm() {
    await this.load();
    if (!this.meta) return;
    const idle = Date.now() - (this.meta.touched || this.meta.created);
    if (this.sockets().some(ws => ws.readyState === 1) || idle < WAIT_FOR_FRIEND) { await this.ctx.storage.setAlarm(Date.now() + WAIT_FOR_FRIEND); return; }
    await this.ctx.storage.deleteAll();
    this.meta = null; this.ref = null;
  }
}
