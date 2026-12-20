/* ------------------------------------------------------------- controls
 * Three settings in the Help and settings panel (the ? button), beside which way dragging turns: which keys walk
 * and which look (WASD and arrows; swapped for a southpaw; or both walking), looking up and down with the keys
 * normal or inverted, and the touch joystick on the left or the right. Kept in this browser, for every visit. */
function applyControls() { root.classList.toggle('joyright', controls().joyRight); }
function renderControls() {
  const c = controls();
  for (const b of helpPanel.querySelectorAll('[data-keys]')) b.setAttribute('aria-checked', String(b.dataset.keys === c.keys));
  for (const b of helpPanel.querySelectorAll('[data-inv]')) b.setAttribute('aria-checked', String((b.dataset.inv === '1') === !!c.invert));
  for (const b of helpPanel.querySelectorAll('[data-joy]')) b.setAttribute('aria-checked', String((b.dataset.joy === '1') === !!c.joyRight));
}
function setControls(patch) {
  store.controls = Object.assign(controls(), patch); save();
  keys.clear(); applyControls(); renderControls(); touchCopy();
}
for (const b of helpPanel.querySelectorAll('[data-keys]')) b.addEventListener('click', () => setControls({ keys: b.dataset.keys }));
for (const b of helpPanel.querySelectorAll('[data-inv]')) b.addEventListener('click', () => setControls({ invert: b.dataset.inv === '1' }));
for (const b of helpPanel.querySelectorAll('[data-joy]')) b.addEventListener('click', () => setControls({ joyRight: b.dataset.joy === '1' }));
// Arrow keys move between the choices of a group, as in the drag setting above them.
for (const seg of [...helpPanel.querySelectorAll('.seg')].slice(1)) seg.addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  const bs = [...seg.querySelectorAll('[role="radio"]')], i = bs.findIndex(b => b.getAttribute('aria-checked') === 'true');
  const n = bs[(i + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? bs.length - 1 : 1)) % bs.length];
  e.preventDefault(); e.stopPropagation(); n.click(); n.focus();
});
applyControls(); renderControls();
