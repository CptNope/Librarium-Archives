/* ------------------------------------------------------------- the print-and-play vault
 * Every playable table as a PDF to print at home, kept in one place in the lobby (the Merchanary, one of Hall L's desks),
 * searchable and set out wing by wing like All exhibits. A table's PDF unlocks once the visitor has beaten the
 * Scribe there, at any level: the passport's seal. A locked one offers the way to its table instead. The paper,
 * A4 or US Letter, starts from the browser's language and is remembered. The lock is a reward, not a guard: the
 * PDFs themselves are public files. */
const vault = $('#lm-vault'), vaultSearch = $('#lm-vaultSearch');
const vaultPaper = () => (store.paper === 'a4' || store.paper === 'letter' ? store.paper : printPaper());
const vaultOpenTo = s => !!(store.best && store.best[s.game] !== undefined);
function renderVault() {
  const q = vaultSearch.value.trim().toLowerCase(), cols = $('#lm-vaultCols'), paper = vaultPaper();
  cols.innerHTML = '';
  const tables = STOPS.filter(s => s.game), open = tables.filter(vaultOpenTo).length;
  $('#lm-vaultCount').textContent = `${open} of ${tables.length} unlocked`;
  $('#lm-vaultPaper').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === paper)));
  let shown = 0;
  for (const w of WINGS) {
    const items = STOPS.map((s, i) => [s, i]).filter(([s]) => s.wing === w.n && s.game)
      .filter(([s]) => !q || [s.title, s.short, s.rail, s.eyebrow, s.date].join(' ').toLowerCase().includes(q));
    if (!items.length) continue;
    const col = document.createElement('section'); col.className = 'indexwing';
    const h = document.createElement('h3'); h.innerHTML = '<span class="r"></span><span class="n"></span><span class="dd"></span>';
    h.querySelector('.r').textContent = w.roman; h.querySelector('.n').textContent = w.title;
    h.querySelector('.dd').textContent = `${items.filter(([s]) => vaultOpenTo(s)).length} of ${items.length} unlocked`;
    col.appendChild(h);
    const ul = document.createElement('ul'); ul.className = 'vaultlist';
    for (const [s, i] of items) {
      const li = document.createElement('li');
      if (vaultOpenTo(s)) {
        const a = document.createElement('a'); a.className = 'vopen'; a.href = `${PRINT_BASE}${s.id}-${paper}.pdf`; a.target = '_blank'; a.rel = 'noopener';
        a.innerHTML = '<span class="t"></span><span class="d"></span>';
        a.querySelector('.t').textContent = s.title; a.querySelector('.d').textContent = paper === 'letter' ? 'PDF · Letter' : 'PDF · A4';
        a.title = `Print and play ${s.title}: the rules, the board, and the pieces or cards to cut out (${paper === 'letter' ? 'US Letter' : 'A4'})`;
        li.appendChild(a);
      } else {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'vlocked';
        b.innerHTML = '<span class="t"></span><span class="d"><svg viewBox="0 0 20 20" width="11" height="11" aria-hidden="true"><path d="M6 9V6.5a4 4 0 018 0V9M5 9h10v8H5z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>Beat the Scribe</span>';
        b.querySelector('.t').textContent = s.title;
        b.title = `Locked until you beat the Scribe at ${s.title}, at any level. Go to its table.`;
        b.addEventListener('click', () => { openVault(false); goStop(i); });
        li.appendChild(b);
      }
      ul.appendChild(li); shown++;
    }
    col.appendChild(ul); cols.appendChild(col);
  }
  $('#lm-vaultNone').hidden = shown > 0;
}
function openVault(on) {
  if (on && mode !== 'gallery') return;
  if (!on && vault.hidden) return;
  if (on) { openIndex(false); openPassport(false); asideFor(true); }
  vault.hidden = !on;
  if (!on) asideFor(false);
  if (on) { renderVault(); vaultSearch.focus({ preventScroll: true }); }
}
$('#lm-vaultClose').addEventListener('click', () => openVault(false));
vaultSearch.addEventListener('input', renderVault);
vaultSearch.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); openVault(false); } e.stopPropagation(); });
vault.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); openVault(false); } });
$('#lm-vaultPaper').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; store.paper = b.dataset.p; save(); renderVault(); });
