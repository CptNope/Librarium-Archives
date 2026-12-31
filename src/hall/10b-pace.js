/* ---------------------------------------------------------------- pace
 * How often the hall is drawn. A still picture drawn sixty times a second (a hundred and twenty on many phones)
 * empties a battery for nothing, so:
 *   moving   anything is happening: a touch, a key, walking, a glide, a piece on its way. Every frame, though a
 *            touch screen that refreshes faster than 90 times a second is drawn at every other refresh.
 *   looking  the visitor stands still, and only the candles and the dust move: 15 a second on a touch screen,
 *            30 elsewhere.
 *   resting  nobody has touched a touch screen for 20 seconds, or a panel covers the hall, or nothing would move
 *            anyway (reduced motion): twice a second, with the candles and the dust held where they are.
 * The page scrolled so that none of the hall shows (embedded in another page) is not drawn at all.
 * Whatever changes the picture is seen at the next draw in any case; wake() only makes that at once, and every
 * tween calls it, so a move by the Scribe or a friend online starts promptly. */
const PACE = { moving: 0, view: 0, touched: performance.now(), state: 'moving', timer: 0, raf: 0, gap: 0, drew: 0, fresh: false, covered: false, looked: 0, onScreen: true, last: '', quiet: false, onQuiet: [] };
const PACE_REST = 20000; // ms without a touch before a touch screen rests
function wake(ms = 1200) {
  PACE.moving = Math.max(PACE.moving, performance.now() + ms);
  if (!PACE.timer) return;
  clearTimeout(PACE.timer); PACE.timer = 0; PACE.gap = 0; PACE.fresh = true;
  if (!PACE.raf) PACE.raf = requestAnimationFrame(frame);
}
// The visitor did something. Scrolling a panel that covers the hall needs no redraw; a click there may close it, so
// what covers the hall is looked at again.
function touchPace(e) {
  PACE.touched = performance.now(); if (PACE.quiet) setQuiet(false);
  if (PACE.covered && /move|wheel/.test(e.type)) return;
  PACE.looked = 0; wake();
}
function setQuiet(v) { PACE.quiet = v; for (const fn of PACE.onQuiet) fn(v); }
for (const e of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'touchmove', 'keydown', 'keyup', 'click']) root.addEventListener(e, touchPace, { capture: true, passive: true });
document.addEventListener('keydown', touchPace, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { PACE.touched = performance.now(); PACE.fresh = true; if (PACE.timer) wake(); else if (!PACE.raf) PACE.raf = requestAnimationFrame(frame); } });
if (window.IntersectionObserver) new IntersectionObserver(es => { PACE.onScreen = es[es.length - 1].isIntersecting; if (PACE.onScreen) wake(300); }).observe(canvas);
// Is a panel over the whole hall? Five points of the picture are looked at, four times a second at most.
function lookCovered(now) {
  if (now - PACE.looked < 250) return; PACE.looked = now;
  const r = canvas.getBoundingClientRect(); if (!r.width) return;
  PACE.covered = [[0.5, 0.2], [0.2, 0.35], [0.8, 0.35], [0.5, 0.5], [0.5, 0.75]].every(([x, y]) => { const e = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y); return e && e !== canvas && root.contains(e); });
}
// What the hall should be doing now. The camera and the lamp are compared with the last draw, so whatever moves them counts.
function paceOf(now) {
  lookCovered(now);
  const at = [cam.pos.x, cam.pos.y, cam.pos.z, cam.yaw, cam.pitch, view.zoom, view.panX, view.panY, viewShift, lamp.k].map(v => v.toFixed(4)).join();
  if (at !== PACE.last) { PACE.last = at; PACE.view = now + 200; }
  const idle = now - PACE.touched > PACE_REST;
  if (touchUI && idle !== PACE.quiet && (idle || PACE.quiet)) setQuiet(idle);
  if (tweens.length || now < PACE.view) return 'moving'; // (even behind a panel: a phone shows a strip of the hall above the placard)
  if (PACE.covered) return 'resting';
  if (now < PACE.moving || keys.size || joy.id !== null) return 'moving';
  return reduceMotion || (touchUI && idle) ? 'resting' : 'looking';
}
const paceGap = state => (state === 'moving' ? 0 : state === 'resting' ? 500 : touchUI ? 66 : 33);
