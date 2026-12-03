
/* Chat, online (23c): short messages between the people in a room, at the table (the Chat button and its panel)
 * and at the Games Desk (the same log under the room). The server keeps the last thirty and sends them again to a
 * player who comes back (server/room.mjs); it cleans each message to plain text, and the page only ever sets it
 * as text. A message that arrives while neither log is in view counts on the Chat button (and the desk's dot),
 * and shows for a moment under the bar, or as a passing note in the hall. Typing never reaches the hall's keys. */
const chat = { list: [], unread: 0, peekTimer: 0, statusTimer: 0, seenId: 0, ok: true };
const CHAT_MAX = 300;
const chatBtn = $('#lm-chatBtn'), chatPanel = $('#lm-chat'), chatPeek = $('#lm-chatPeek');
const CHAT_LOGS = [[$('#lm-chatLog'), $('#lm-chatForm'), $('#lm-chatText'), $('#lm-chatStatus')], [$('#lm-onChatLog'), $('#lm-onChatForm'), $('#lm-onChatText'), $('#lm-onChatStatus')]];

// Who wrote it: you; at a table for two, your friend; at a bigger table, the seat they play (or, before a game,
// the room's host or a guest in the order they joined).
function chatWho(m) {
  if (m.seat === net.seat) return 'You';
  if (!(net.players > 2)) return 'Your friend';
  if (m.gameSeat != null && play.online && play.game && play.game.who) { const w = play.game.who(m.gameSeat); if (w && w !== 'You') return w; }
  return m.seat === 0 ? 'The host' : `Guest ${m.seat}`;
}
const chatTime = at => { const d = new Date(at); return isNaN(d) ? '' : d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
function chatItem(m, prev) {
  const li = document.createElement('li');
  li.classList.toggle('mine', m.seat === net.seat);
  li.classList.toggle('cont', !!prev && prev.seat === m.seat && m.at - prev.at < 120000);
  const who = document.createElement('span'); who.className = 'who';
  const name = document.createElement('span'); name.textContent = m.who;
  const t = document.createElement('time'); t.dateTime = new Date(m.at).toISOString(); t.textContent = chatTime(m.at);
  who.append(name, t);
  li.append(who, document.createTextNode(m.text)); // text, never markup
  return li;
}
// Whether a log is on screen: the table's panel, or the desk with a room open.
const chatInView = () => (!chatPanel.hidden && mode === 'play') || (!onlinePanel.hidden && !$('#lm-onWait').hidden);
function chatRender(all) {
  for (const [log] of CHAT_LOGS) {
    if (all) { log.textContent = ''; chat.list.forEach((m, i) => log.appendChild(chatItem(m, chat.list[i - 1]))); }
    else { const n = chat.list.length; if (n) log.appendChild(chatItem(chat.list[n - 1], chat.list[n - 2])); while (log.children.length > n) log.firstElementChild.remove(); }
    log.scrollTop = log.scrollHeight;
  }
}
function chatBadge(pop) {
  const u = $('#lm-chatUnread');
  u.hidden = !chat.unread; u.textContent = chat.unread > 9 ? '9+' : String(chat.unread);
  if (pop && chat.unread) { u.classList.remove('pop'); void u.offsetWidth; u.classList.add('pop'); }
  chatBtn.setAttribute('aria-label', chat.unread ? `Chat, ${chat.unread} new` : 'Chat');
  if (deskBtn) deskBtn.classList.toggle('asking', !!(net.proposal && net.proposal.by !== net.seat) || (chat.unread > 0 && !play.online));
}
function chatRead() { if (chat.unread) { chat.unread = 0; chatBadge(); } chat.seenId = chat.list.length ? chat.list[chat.list.length - 1].id : 0; if (net.code) rememberRoom(net.code, { seen: chat.seenId }); }

// The history, sent with welcome: everything after the last message this browser saw in the room counts as new.
// A server from before chat sends none: the chat says so, and its line is put away.
function chatHistory(list) {
  chat.ok = Array.isArray(list);
  for (const [, form] of CHAT_LOGS) form.hidden = !chat.ok;
  if (!chat.ok) { chat.list = []; chatRender(true); chatStatus('Chat needs a newer game server. Whoever runs it needs to deploy it again (see docs/online.md).', true, true); chatSeat(); return; }
  const seen = ((store.rooms || {})[net.code] || {}).seen || 0;
  chat.list = (list || []).map(m => Object.assign({}, m, { who: chatWho(m) }));
  chat.seenId = seen;
  chat.unread = chat.list.filter(m => m.id > seen && m.seat !== net.seat).length;
  chatRender(true); chatBadge();
  if (chatInView()) chatRead();
}
function chatArrive(m) {
  if (chat.list.some(x => x.id === m.id)) return;
  m = Object.assign({}, m, { who: chatWho(m) });
  chat.list.push(m); if (chat.list.length > 30) chat.list.shift();
  chatRender(false);
  if (m.seat === net.seat) { chatRead(); return; }
  sfx.notify && sfx.notify(true);
  if (chatInView()) { chatRead(); return; }
  chat.unread++; chatBadge(true);
  if (play.online && mode === 'play') chatPeekShow(m);
  else toast(`${m.who}: ${m.text.length > 90 ? m.text.slice(0, 88) + '…' : m.text}`);
}
function chatPeekShow(m) {
  clearTimeout(chat.peekTimer);
  chatPeek.textContent = '';
  const b = document.createElement('button'); b.type = 'button';
  const who = document.createElement('b'); who.textContent = m.who;
  b.append(who, document.createTextNode(m.text));
  b.setAttribute('aria-label', `${m.who} says: ${m.text}. Open the chat`);
  b.addEventListener('click', () => { chatPeekHide(true); chatShow(true); });
  chatPeek.appendChild(b);
  chat.peekTimer = setTimeout(() => chatPeekHide(), 6000);
}
function chatPeekHide(now) {
  clearTimeout(chat.peekTimer);
  const b = chatPeek.firstElementChild; if (!b) return;
  if (now) { chatPeek.textContent = ''; return; }
  b.classList.add('out'); chat.peekTimer = setTimeout(() => { chatPeek.textContent = ''; }, 380);
}
function chatStatus(text, warn, stay) {
  for (const [, , , st] of CHAT_LOGS) { st.textContent = text || ''; st.classList.toggle('warn', !!warn); }
  clearTimeout(chat.statusTimer); if (text && !stay) chat.statusTimer = setTimeout(() => chatStatus(''), 5000);
}

// The table's panel: it takes the place of the rules and the moves while it is open.
function chatShow(on) {
  if (on && !(play.online && mode === 'play')) return;
  chatPanel.hidden = !on; chatBtn.setAttribute('aria-expanded', String(on));
  if (on) {
    hudMenu(false); $('#lm-rules').hidden = true; $('#lm-moves').hidden = true; showScoring(false); $('#lm-movesBtn').setAttribute('aria-expanded', 'false');
    chatPeekHide(true); chatRead();
    const log = $('#lm-chatLog'); log.scrollTop = log.scrollHeight;
    if (!matchMedia('(pointer: coarse)').matches) $('#lm-chatText').focus({ preventScroll: true }); // a phone keeps its keyboard down until asked
  }
  coachAside();
}
// The Chat button shows at an online table; the room's chat is put away when the room is left.
function chatSeat() {
  const on = !!(play.online && mode === 'play' && chat.ok);
  chatBtn.hidden = !on;
  if (!on) { chatShow(false); chatPeekHide(true); return; }
  for (const m of chat.list) m.who = chatWho(m); // at a bigger table, the names of the seats now taken
  chatRender(true); chatBadge();
}
function chatReset() { chat.list = []; chat.unread = 0; chat.seenId = 0; chat.ok = true; for (const [, form] of CHAT_LOGS) form.hidden = false; chatRender(true); chatBadge(); chatStatus(''); chatSeat(); }

chatBtn.addEventListener('click', () => chatShow(chatPanel.hidden));
$('#lm-chatClose').addEventListener('click', () => { chatShow(false); chatBtn.focus({ preventScroll: true }); });
for (const [, form, input] of CHAT_LOGS) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = input.value.replace(/\s+/g, ' ').trim().slice(0, CHAT_MAX);
    if (!text) return;
    if (!net.code) { chatStatus('You are not in a room.', true); return; }
    if (netSend({ t: 'chat', text })) { input.value = ''; chatStatus(''); }
    else chatStatus('Not connected. Your message was not sent.', true);
  });
  // Typing stays in the box: no key reaches the hall or the table (Escape puts the panel away).
  input.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape' && form === $('#lm-chatForm')) { e.preventDefault(); chatShow(false); chatBtn.focus({ preventScroll: true }); }
  });
}
chatPanel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); chatShow(false); chatBtn.focus({ preventScroll: true }); } });
new MutationObserver(() => { if (chatInView()) chatRead(); }).observe(onlinePanel, { attributes: true, attributeFilter: ['hidden'] });
