/* --------------------------------------------------------------- speed
 * ?speed in the address: a small readout of how often the hall is drawn and what a draw costs, for trying it on a
 * real phone. The state is the pace's (10b-pace.js): moving, looking or resting. */
if (/[?&]speed\b/.test(location.search)) {
  const box = document.createElement('div'); box.className = 'speedbox'; box.setAttribute('aria-hidden', 'true'); root.appendChild(box);
  let was = 0, at = performance.now();
  setInterval(() => {
    const now = performance.now(), n = (PACE.drawn || 0) - was, r = renderer.info.render; was = PACE.drawn || 0;
    box.textContent = `${Math.round(n * 1000 / (now - at))} draws a second \u00b7 ${PACE.state}${PACE.covered ? ' (covered)' : ''}\n${r.calls} calls \u00b7 ${Math.round(r.triangles / 1000)}k triangles \u00b7 ${canvas.width}\u00d7${canvas.height}`;
    at = now;
  }, 1000);
}
