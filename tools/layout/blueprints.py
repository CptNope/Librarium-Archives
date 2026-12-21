"""Blueprints of the Librarium Archives hall: one SVG per sheet, ARCH D (36 x 24 in) landscape, drawn in millimetres,
with named Inkscape layers, white linework on blueprint blue. Drawn from the hall's own layout, as
tools/layout/layout-data.cjs extracts it (1 unit in the 3D hall = 1 metre).

    node tools/layout/layout-data.cjs && python3 tools/layout/blueprints.py      (or: npm run build:blueprints)
    python3 tools/layout/blueprints.py [layout.json] [out dir]   defaults: dist/layout/layout.json, docs/blueprints

Plan orientation: the hall runs left to right from the entrance; the visitor's left (hall x = -5) is the top of the
drawing. Station = metres from the entrance wall. Standard library only."""
import json, math, sys, os, html, re, datetime

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
L = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'dist', 'layout', 'layout.json')))
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'docs', 'blueprints')
os.makedirs(OUT, exist_ok=True)
HALL, STOPS = L['HALL'], L['STOPS']
Z0 = HALL['zNear']; ZF = HALL['zFar']; HALF = HALL['half']; HH = HALL['h']
LEN = Z0 - ZF
DIV = HALL['dividers']
st = lambda z: Z0 - z  # station along the hall, metres
EX = [s for s in STOPS if s['build']]
ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
WING_NAME = ['The Dawn of Play', 'Strategy Takes the Table', 'Kings, Cards and Courts', 'Printed Boards and Parlour Tables', 'The Modern Board Game', 'Games of the World', 'Games of Reason']
WING_DATES = ['c. 3100 – 2000 BCE', 'c. 500 BCE – 1000 CE', 'c. 480 – 1450 CE', 'c. 1300 – 1900 CE', 'c. 1840 CE – today', 'across the oceans', 'c. 1813 – 1969 CE']
EDGES = DIV + [ZF]  # z of each wing's start and end: Wing I from the lobby's arch (DIV[0]), each to the next arch
LOBBY_EDGES = (Z0, DIV[0])  # Hall L, the lobby: the entrance wall to its arch
DESKS = [s for s in STOPS if s.get('desk')]  # its four desks, each with z and side
DESK_NAME = {'lobby': "AUGUR'S DESK", 'auracle': 'AURACLE', 'merchanary': 'MERCHANARY', 'cardinal': 'CARDINAL'}
DESK_SIZE = {'lobby': (2.02, 0.76), 'auracle': (1.08, 0.68), 'merchanary': (1.92, 0.74), 'cardinal': (1.6, 0.74)}  # along the wall, out from it
DESK_OPENS = {'online': 'Online rooms and saved games', 'music': 'The music', 'print': 'Print and play, paid in wins', 'passport': 'The passport'}
# Tag each exhibit with its wing number and index: 101, 102 ... 630.
for w in range(1, max(e['wing'] for e in EX) + 1):
    for i, s in enumerate([e for e in EX if e['wing'] == w]):
        s['tag'] = w * 100 + i + 1
DATE = datetime.date.today().isoformat(); REV = 'v' + json.load(open(os.path.join(ROOT, 'package.json')))['version']
# The last three releases, from the changelog: (version, title).
REVS = re.findall(r'^## (\d+\.\d+\.\d+): (.+)$', open(os.path.join(ROOT, 'CHANGELOG.md'), encoding='utf-8').read(), re.M)[:3][::-1]

# ---------------------------------------------------------------- sheet and style
W, H = 914.4, 609.6           # ARCH D, mm
M = 12.7                      # border margin
TB = 96                       # title block width (right side)
DX0, DY0 = M + 10, M + 10     # drawing area
DX1, DY1 = W - M - TB - 10, H - M - 10
BG = '#123f78'; INK = '#eaf3ff'; SOFT = '#a9c8ee'; FAINT = '#2d5d98'; GRIDC = '#1b4a87'; ACC = '#ffd27a'
FONT = "'Liberation Sans Narrow','Arial Narrow','DejaVu Sans Condensed',sans-serif"
FONTW = "'Liberation Sans','Arial','DejaVu Sans',sans-serif"
e = lambda t: html.escape(str(t), quote=True)

class Sheet:
    def __init__(self, num, title, scale_note):
        self.num, self.title, self.scale_note = num, title, scale_note
        self.layers = {}
        self.order = ['Background', 'Grid', 'Overhead', 'Floor finishes', 'Walls', 'Shelving', 'Fixtures', 'Exhibits', 'Dimensions', 'Annotations', 'Tables', 'Title block']
    def add(self, layer, s):
        self.layers.setdefault(layer, []).append(s)
    def svg(self):
        out = [f'<?xml version="1.0" encoding="UTF-8" standalone="no"?>',
               f'<!-- Librarium Archives, sheet {self.num}: {e(self.title)}. Drawn in mm on ARCH D; 1 hall unit = 1 m. Layers are Inkscape layers. -->',
               f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" '
               f'width="{W}mm" height="{H}mm" viewBox="0 0 {W} {H}" version="1.1">',
               f'<title>Librarium Archives · {self.num} · {e(self.title)}</title>',
               '<sodipodi:namedview id="namedview" pagecolor="#ffffff" bordercolor="#666666" inkscape:document-units="mm" showgrid="false"/>',
               '<defs>'
               f'<pattern id="poche" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.6" height="1.6" fill="{BG}"/><line x1="0" y1="0" x2="0" y2="1.6" stroke="{SOFT}" stroke-width="0.35"/></pattern>'
               f'<pattern id="carpet" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><rect width="2.4" height="2.4" fill="none"/><circle cx="1.2" cy="1.2" r="0.18" fill="{SOFT}" opacity="0.55"/></pattern>'
               f'<marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="{INK}"/></marker>'
               f'<marker id="tick" viewBox="-5 -5 10 10" refX="0" refY="0" markerWidth="3.2" markerHeight="3.2" orient="auto"><line x1="-3" y1="3" x2="3" y2="-3" stroke="{INK}" stroke-width="1.2"/></marker>'
               '</defs>']
        for i, name in enumerate(self.order):
            if name not in self.layers: continue
            out.append(f'<g inkscape:groupmode="layer" inkscape:label="{e(name)}" id="layer{i}">')
            out.extend(self.layers[name])
            out.append('</g>')
        out.append('</svg>')
        return '\n'.join(out)

def line(x1, y1, x2, y2, w=0.25, c=INK, dash=None, extra=''):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<line x1="{x1:.3f}" y1="{y1:.3f}" x2="{x2:.3f}" y2="{y2:.3f}" stroke="{c}" stroke-width="{w}"{d} stroke-linecap="round" {extra}/>'
def rect(x, y, w_, h_, sw=0.25, c=INK, fill='none', dash=None, rx=0, extra=''):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<rect x="{x:.3f}" y="{y:.3f}" width="{w_:.3f}" height="{h_:.3f}" rx="{rx}" fill="{fill}" stroke="{c}" stroke-width="{sw}"{d} {extra}/>'
def text(x, y, t, size=2.5, c=INK, anchor='start', weight='normal', rot=0, font=FONT, ls=0.06, extra=''):
    tr = f' transform="rotate({rot} {x:.3f} {y:.3f})"' if rot else ''
    return f'<text x="{x:.3f}" y="{y:.3f}" font-family="{font}" font-size="{size}" fill="{c}" text-anchor="{anchor}" font-weight="{weight}" letter-spacing="{ls*size:.3f}"{tr} {extra}>{e(t)}</text>'
def circle(cx, cy, r, sw=0.25, c=INK, fill='none'):
    return f'<circle cx="{cx:.3f}" cy="{cy:.3f}" r="{r}" fill="{fill}" stroke="{c}" stroke-width="{sw}"/>'
def path(d, sw=0.25, c=INK, fill='none', dash=None):
    dd = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<path d="{d}" fill="{fill}" stroke="{c}" stroke-width="{sw}"{dd} stroke-linejoin="round"/>'

def frame(sh):
    sh.add('Background', f'<rect x="0" y="0" width="{W}" height="{H}" fill="{BG}"/>')
    g = []
    for x in range(0, int(W) + 1, 10):
        g.append(line(x, 0, x, H, 0.12 if x % 50 else 0.22, GRIDC))
    for y in range(0, int(H) + 1, 10):
        g.append(line(0, y, W, y, 0.12 if y % 50 else 0.22, GRIDC))
    sh.add('Grid', '\n'.join(g))
    t = []
    t.append(rect(M, M, W - 2 * M, H - 2 * M, 0.7))
    t.append(rect(M + 2, M + 2, W - 2 * M - 4, H - 2 * M - 4, 0.25))
    # Zone marks round the border, as on a drawing sheet.
    cols, rows = 8, 6
    for i in range(cols):
        x = M + (W - 2 * M) * (i + 0.5) / cols
        for y in (M - 4.5, H - M + 7):
            t.append(text(x, y, str(cols - i), 3, SOFT, 'middle'))
        if i: t.append(line(M + (W - 2 * M) * i / cols, M - 3, M + (W - 2 * M) * i / cols, M, 0.25, SOFT)); t.append(line(M + (W - 2 * M) * i / cols, H - M, M + (W - 2 * M) * i / cols, H - M + 3, 0.25, SOFT))
    for j in range(rows):
        y = M + (H - 2 * M) * (j + 0.5) / rows
        for x in (M - 6, W - M + 3):
            t.append(text(x + 1.5, y + 1, 'ABCDEF'[j], 3, SOFT, 'middle'))
    # The title block, down the right side.
    x0 = W - M - 2 - TB; y0 = M + 2; y1 = H - M - 2; xr = W - M - 2
    t.append(line(x0, y0, x0, y1, 0.5))
    yy = y0
    def band(hh, rule=True):
        nonlocal yy
        top = yy; yy += hh
        if rule: t.append(line(x0, yy, xr, yy, 0.35))
        return top
    b = band(30)
    t.append(text(x0 + 5, b + 10, 'JEREMY ANDERSON TECH', 5.2, INK, 'start', 'bold', font=FONTW, ls=0.08))
    t.append(text(x0 + 5, b + 16.5, 'SOFTWARE ARCHITECTURE · WEB · GAMES', 2.6, SOFT, ls=0.12))
    t.append(text(x0 + 5, b + 22, 'jeremyanderson.tech', 2.6, SOFT))
    b = band(44)
    t.append(text(x0 + 5, b + 6, 'PROJECT', 2.2, SOFT, ls=0.2))
    t.append(text(x0 + 5, b + 16, 'LIBRARIUM', 8, ACC, 'start', 'bold', font=FONTW, ls=0.1))
    t.append(text(x0 + 5, b + 25, 'ARCHIVES', 8, ACC, 'start', 'bold', font=FONTW, ls=0.1))
    t.append(text(x0 + 5, b + 32, 'A playable museum of board and card games', 2.8, INK))
    t.append(text(x0 + 5, b + 37.5, 'Three.js hall · WordPress plugin · online play', 2.6, SOFT))
    b = band(18)
    t.append(text(x0 + 5, b + 6, 'CLIENT', 2.2, SOFT, ls=0.2))
    t.append(text(x0 + 5, b + 13, 'LIBRARIUM GAMES · librarium.games', 3.2, INK))
    b = band(60)
    t.append(text(x0 + 5, b + 6, 'GENERAL NOTES', 2.2, SOFT, ls=0.2))
    notes = ['1. Drawn from the hall as built in the 3D model,', '   release ' + REV + ' (layoutHall, 05-hall.js).', '2. 1 model unit = 1 metre. Dimensions in metres', '   unless noted; levels from finished floor 0.000.',
             '3. Exhibit positions follow the stop order:', '   5.500 apart, sides alternating, first exhibit', '   7.000 past the lobby\'s arch; each arch 10.500', '   after a wing\'s last exhibit, the next wing\'s', '   first exhibit 7.000 beyond the arch.',
             '4. Tables on the plinths vary by game and are', '   not shown; see sheet A-501 for the plinth.', '5. Overhead items (beams, banners, arches) dashed.']
    for i, n in enumerate(notes): t.append(text(x0 + 5, b + 11.5 + i * 3.9, n, 2.5, INK))
    b = band(34)
    t.append(text(x0 + 5, b + 6, 'REVISIONS', 2.2, SOFT, ls=0.2))
    for i, (r, n) in enumerate(REVS):
        d = ''
        n = n[0].upper() + n[1:]
        n = n if len(n) <= 34 else n[:33] + '…'
        yy2 = b + 12 + i * 6
        t.append(text(x0 + 5, yy2, r, 2.6, INK)); t.append(text(x0 + 18, yy2, n, 2.6, INK))
        t.append(line(x0 + 3, yy2 + 2, xr - 3, yy2 + 2, 0.12, FAINT))
    b = band(34)
    t.append(text(x0 + 5, b + 6, 'KEY PLAN', 2.2, SOFT, ls=0.2))
    kx0, kx1, ky, kh = x0 + 5, xr - 5, b + 12, 5
    hl = getattr(sh, 'key', None)
    for i, (za_, zb_, nm_) in enumerate([LOBBY_EDGES + ('L',)] + [(EDGES[j], EDGES[j + 1], ROMAN[j]) for j in range(len(EDGES) - 1)]):
        xa_ = kx0 + st(za_) / LEN * (kx1 - kx0); xb_ = kx0 + st(zb_) / LEN * (kx1 - kx0)
        on = hl == i or hl == 'all'
        t.append(rect(xa_, ky, xb_ - xa_, kh, 0.3, INK, 'url(#poche)' if on else 'none'))
        t.append(text((xa_ + xb_) / 2, ky + kh + 4, nm_, 2.3, ACC if on else INK, 'middle', 'bold' if on else 'normal'))
    t.append(text(kx0, ky + kh + 10, 'ENTRANCE', 1.9, SOFT, ls=0.15)); t.append(text(kx1, ky + kh + 10, 'CLOSED ARCH', 1.9, SOFT, 'end', ls=0.15))
    b = band(20)
    t.append(text(x0 + 5, b + 6, 'STATUS', 2.2, SOFT, ls=0.2))
    t.append(rect(x0 + 5, b + 8.5, 70, 7.5, 0.45, ACC))
    t.append(text(x0 + 40, b + 13.8, getattr(sh, 'status', 'AS BUILT · RECORD DRAWING'), 3.0, ACC, 'middle', 'bold', ls=0.12))
    # Sheet title, scale, date, number at the foot.
    yfoot = y1 - 100
    t.append(line(x0, yfoot, xr, yfoot, 0.35))
    t.append(text(x0 + 5, yfoot + 6, 'SHEET TITLE', 2.2, SOFT, ls=0.2))
    words, lines_, cur = sh.title.upper().split(), [], ''
    for wd in words:
        if len(cur + ' ' + wd) > 26: lines_.append(cur.strip()); cur = wd
        else: cur += ' ' + wd
    lines_.append(cur.strip())
    for i, ln in enumerate(lines_[:3]): t.append(text(x0 + 5, yfoot + 16 + i * 7, ln, 5.2, INK, 'start', 'bold', font=FONTW, ls=0.04))
    yk = yfoot + 40
    t.append(line(x0, yk, xr, yk, 0.35)); t.append(line(x0 + TB / 2, yk, x0 + TB / 2, yk + 26, 0.35))
    t.append(text(x0 + 5, yk + 5.5, 'SCALE', 2.2, SOFT, ls=0.2)); t.append(text(x0 + 5, yk + 11.5, sh.scale_note, 3.0, INK))
    t.append(text(x0 + TB / 2 + 4, yk + 5.5, 'DATE', 2.2, SOFT, ls=0.2)); t.append(text(x0 + TB / 2 + 4, yk + 11.5, DATE, 3.0, INK))
    t.append(line(x0, yk + 14, xr, yk + 14, 0.25))
    t.append(text(x0 + 5, yk + 19, 'DRAWN', 2.2, SOFT, ls=0.2)); t.append(text(x0 + 5, yk + 24, 'J. ANDERSON / CLAUDE', 2.8, INK))
    t.append(text(x0 + TB / 2 + 4, yk + 19, 'RELEASE', 2.2, SOFT, ls=0.2)); t.append(text(x0 + TB / 2 + 4, yk + 24, REV, 2.8, INK))
    ys = yk + 26
    t.append(line(x0, ys, xr, ys, 0.5))
    t.append(text(x0 + 5, ys + 6, 'SHEET', 2.2, SOFT, ls=0.2))
    t.append(text(x0 + TB / 2, ys + 26, sh.num, 17, ACC, 'middle', 'bold', font=FONTW, ls=0.02))
    t.append(text(x0 + TB / 2, y1 - 3, 'PROPERTY OF THE CLIENT · FOR DESIGN REFERENCE', 2.0, SOFT, 'middle', ls=0.12))
    sh.add('Title block', '\n'.join(t))

def scale_bar(sh, x, y, k, scale, step=None):
    """A graphic scale in metres: k = mm per metre."""
    step = step or {75: 2, 50: 1, 100: 2, 125: 2, 150: 2, 200: 5, 250: 5, 300: 5, 500: 10, 1000: 20, 25: 0.5, 20: 0.5, 10: 0.25}[scale]
    n = 5; o = []
    for i in range(n):
        o.append(rect(x + i * step * k, y, step * k, 2, 0.25, INK, INK if i % 2 == 0 else 'none'))
    for i in range(n + 1):
        v = i * step
        o.append(text(x + i * step * k, y + 6, (f'{v:g}'), 2.4, INK, 'middle'))
    o.append(text(x + n * step * k + 3, y + 2, 'm', 2.6, INK))
    o.append(text(x, y - 2.5, f'SCALE 1:{scale}', 2.4, SOFT, ls=0.15))
    sh.add('Annotations', '\n'.join(o))

def title_mark(sh, x, y, label, name, scale, ref=None):
    """A drawing title: a bubble with its label, the name underlined, the scale beneath."""
    o = [circle(x + 6, y, 6, 0.5), line(x, y, x + 12, y, 0.3), text(x + 6, y - 1.3, label, 4, INK, 'middle', 'bold', font=FONTW), text(x + 6, y + 4.5, ref or '', 2.4, INK, 'middle'),
         text(x + 15, y - 1, name.upper(), 5, INK, 'start', 'bold', font=FONTW, ls=0.05), line(x + 15, y + 1.2, x + 15 + len(name) * 2.8, y + 1.2, 0.5), text(x + 15, y + 6, scale, 2.8, SOFT, ls=0.1)]
    sh.add('Annotations', '\n'.join(o))

def fmt(v): return f'{v:.3f}'

def dim_h(sh, xa, xb, y, label, above=True, ext=None):
    """A horizontal dimension line between xa and xb at y, with ticks and extension lines down to ext."""
    o = [line(xa, y, xb, y, 0.18), line(xa - 1, y + 1, xa + 1, y - 1, 0.4), line(xb - 1, y + 1, xb + 1, y - 1, 0.4)]
    if ext is not None:
        for xx in (xa, xb): o.append(line(xx, ext, xx, y + (-1.5 if ext > y else 1.5), 0.13, SOFT))
    if abs(xb - xa) > 6: o.append(text((xa + xb) / 2, y - 1 if above else y + 3.2, label, 2.2, INK, 'middle'))
    sh.add('Dimensions', '\n'.join(o))
def dim_v(sh, x, ya, yb, label, ext=None):
    o = [line(x, ya, x, yb, 0.18), line(x - 1, ya + 1, x + 1, ya - 1, 0.4), line(x - 1, yb + 1, x + 1, yb - 1, 0.4)]
    if ext is not None:
        for yy in (ya, yb): o.append(line(ext, yy, x + (-1.5 if ext > x else 1.5), yy, 0.13, SOFT))
    o.append(text(x - 1.2, (ya + yb) / 2, label, 2.2, INK, 'middle', rot=-90))
    sh.add('Dimensions', '\n'.join(o))

# ---------------------------------------------------------------- plan of a stretch of hall
def plan(sh, za, zb, x0, y0, k, labels=True, detail=True, show_names=True):
    """Draw the hall between z = za (nearer the entrance) and z = zb, its entrance end at x0; k = mm per metre."""
    X = lambda z: x0 + (za - z) * k
    Y = lambda hx: y0 + (hx + HALF) * k
    xa, xb = X(za), X(zb)
    WT = 0.3  # side wall thickness drawn
    o = []
    # Floor finishes: the runner.
    rc = (Z0 + ZF) / 2 - 1; rl = LEN - 6; r0, r1 = rc + rl / 2, rc - rl / 2
    a, b = min(za, r0), max(zb, r1)
    if a > b:
        sh.add('Floor finishes', rect(X(a), Y(-0.8), (a - b) * k, 1.6 * k, 0.18, SOFT, 'url(#carpet)', '1.2 0.8'))
        if detail: sh.add('Annotations', text(X(a) + 4, Y(0) + 1, 'RUNNER 1.600 W', 2.0, SOFT, ls=0.1))
    # Side walls (poche) and shelving.
    for s in (-1, 1):
        yo = Y(s * HALF) if s > 0 else Y(-HALF) - WT * k
        o.append(rect(xa, yo, xb - xa, WT * k, 0.35, INK, 'url(#poche)'))
    sh.add('Walls', '\n'.join(o)); o = []
    sv = []
    for s in (-1, 1):
        y_in = Y(s * (HALF - 0.34)); y_out = Y(s * HALF)
        sv.append(rect(xa, min(y_in, y_out), xb - xa, abs(y_out - y_in), 0.18, SOFT))
        if detail:
            z = Z0
            while z >= ZF:
                if zb <= z <= za: sv.append(line(X(z), y_in, X(z), y_out, 0.12, SOFT))
                z -= 1.6
    sh.add('Shelving', '\n'.join(sv))
    # Overhead: ceiling beams every 3.2, the banners, the arches.
    ov = []
    z = Z0 - 1
    while z > ZF:
        if zb <= z <= za: ov.append(line(X(z), Y(-HALF + 0.34), X(z), Y(HALF - 0.34), 0.12, FAINT, '2 1.2 0.4 1.2'))
        z -= 3.2
    for bz, wn in [(Z0 - 6.6, 'HALL L')] + [(d - 3.6, f'WING {ROMAN[i]}') for i, d in enumerate(DIV)]:
        if zb <= bz <= za:
            ov.append(rect(X(bz) - 0.03 * k, Y(-2.8), 0.06 * k + 0.4, 5.6 * k, 0.25, SOFT, 'none', '1.5 0.8'))
            if labels: ov.append(text(X(bz) + 1.5, Y(2.8) + 3, f'BANNER OVHD · {wn}', 1.9, SOFT, ls=0.08))
    sh.add('Overhead', '\n'.join(ov))
    # End walls and arches.
    wl = []
    if za >= Z0 - 0.01:
        wl.append(rect(X(Z0) - WT * k, Y(-HALF) - WT * k, WT * k, (2 * HALF + 2 * WT) * k, 0.35, INK, 'url(#poche)'))
        if labels: sh.add('Annotations', text(X(Z0) - WT * k - 2, Y(0), 'ENTRANCE WALL', 2.2, INK, 'middle', rot=-90, ls=0.15))
    if zb <= ZF + 0.01:
        wl.append(rect(X(ZF), Y(-HALF) - WT * k, WT * k, (2 * HALF + 2 * WT) * k, 0.35, INK, 'url(#poche)'))
        # The closed arch: a recess 2.400 wide, columns at 1.300, the rope 0.600 out.
        wl.append(rect(X(ZF) - 0.1 * k, Y(-1.2), 0.1 * k, 2.4 * k, 0.25, INK, BG))
        for s in (-1, 1): wl.append(rect(X(ZF + 0.15) - 0.1 * k, Y(s * 1.3) - 0.1 * k, 0.2 * k, 0.2 * k, 0.3, INK, INK))
        wl.append(line(X(ZF + 0.62), Y(-1.2), X(ZF + 0.62), Y(1.2), 0.3, ACC, '1 0.6'))
        if labels:
            sh.add('Annotations', text(X(ZF) + WT * k + 3, Y(0), 'CLOSED ARCH · NEXT WING', 2.2, INK, 'middle', rot=-90, ls=0.15))
            sh.add('Annotations', text(X(ZF + 0.62) - 1.5, Y(1.2) + 3.5, 'ROPE', 1.9, ACC, 'middle'))
    for i, d in enumerate(DIV):
        if zb <= d <= za:
            for s in (-1, 1):
                y_a, y_b = Y(s * 1.5), Y(s * HALF)
                wl.append(rect(X(d) - 0.2 * k, min(y_a, y_b), 0.4 * k, abs(y_b - y_a), 0.35, INK, 'url(#poche)'))
                for f in (0.22, -0.22): wl.append(rect(X(d + f) - 0.1 * k, Y(s * 1.3) - 0.1 * k, 0.2 * k, 0.2 * k, 0.25, INK, INK))
            sh.add('Overhead', line(X(d), Y(-1.5), X(d), Y(1.5), 0.25, SOFT, '1.5 0.8'))
            if labels:
                sh.add('Annotations', f'<g>{circle(X(d), Y(-HALF) - (WT * k) - 9, 4.2, 0.4)}{text(X(d), Y(-HALF) - WT * k - 8, ROMAN[i], 3.4, INK, "middle", "bold", font=FONTW)}</g>')
                sh.add('Annotations', line(X(d), Y(-HALF) - WT * k - 4.8, X(d), Y(-HALF) - WT * k, 0.2, INK))
    sh.add('Walls', '\n'.join(wl))
    # Fixtures: the lobby's four desks, against the walls, and the lectern.
    fx = []
    for d_ in DESKS:
        gz, gx = d_['z'], d_['side'] * 3.05
        if not (zb <= gz <= za): continue
        ln, dp = DESK_SIZE.get(d_['id'], (1.6, 0.74))
        fx.append(rect(X(gz + ln / 2), Y(gx - dp / 2), ln * k, dp * k, 0.35, INK, BG))
        fx.append(rect(X(gz + ln / 2 - 0.06), Y(gx - dp / 2 + 0.07), (ln - 0.12) * k, (dp - 0.14) * k, 0.18, SOFT))
        if labels: sh.add('Annotations', text(X(gz), Y(gx) + 1, DESK_NAME.get(d_['id'], d_['id'].upper()), 2.2 if detail else 1.6, INK, 'middle', 'bold'))
    lz = ZF + 4.5
    if zb <= lz <= za:
        fx.append(rect(X(lz + 0.28), Y(-0.4), 0.56 * k, 0.8 * k, 0.35, INK, BG))
        fx.append(line(X(lz + 0.28), Y(-0.4), X(lz - 0.28), Y(0.4), 0.15, SOFT)); fx.append(line(X(lz + 0.28), Y(0.4), X(lz - 0.28), Y(-0.4), 0.15, SOFT))
        if labels: sh.add('Annotations', text(X(lz), Y(0.4) + 3.5, 'LECTERN', 2.0, INK, 'middle', 'bold'))
    sh.add('Fixtures', '\n'.join(fx))
    # Exhibits: each plinth (1.900 along the hall, 1.300 across), its body, the plaque on the aisle face, its tag.
    ex = []
    for s in EX:
        z = s['z']
        if not (zb <= z <= za): continue
        cx, side = side_x = s['side'] * 2.55, s['side']
        x1, y1_, x2, y2 = X(z + 0.95), Y(cx - 0.65), X(z - 0.95), Y(cx + 0.65)
        ex.append(rect(x1, y1_, x2 - x1, y2 - y1_, 0.35, ACC if s.get('proposed') else INK, BG, '1.6 0.8' if s.get('proposed') else None))
        if detail:
            ex.append(rect(X(z + 0.875), Y(cx - 0.575), 1.75 * k, 1.15 * k, 0.15, SOFT))
            pf = Y(cx - side * 0.65)  # aisle face
            ex.append(line(X(z + 0.31), pf + side * -0.4, X(z - 0.31), pf + side * -0.4, 0.6, ACC))
        r = 3.1 if detail else 2.1
        ex.append(circle((x1 + x2) / 2, (y1_ + y2) / 2, r, 0.3, INK, BG))
        ex.append(text((x1 + x2) / 2, (y1_ + y2) / 2 + (1.05 if detail else 0.7), str(s['tag']), 2.6 if detail else 1.7, INK, 'middle', 'bold', font=FONTW, ls=0))
        if show_names:
            nm = (s.get('short') or s['title'])
            nm = nm if len(nm) <= 30 else nm[:29] + '…'
            yt = Y(-HALF) - WT * k - 3 if side < 0 else Y(HALF) + WT * k + 5.2
            ex.append(line((x1 + x2) / 2, y1_ if side < 0 else y2, (x1 + x2) / 2, yt + (1.4 if side < 0 else -3.6), 0.13, SOFT, '0.8 0.6'))
            ex.append(text((x1 + x2) / 2, yt, nm, 2.0, INK, 'middle', rot=0))
    sh.add('Exhibits', '\n'.join(ex))
    return X, Y

def stationing(sh, za, zb, X, y, every=10, label_every=20):
    o = [line(X(za), y, X(zb), y, 0.25)]
    d0, d1 = st(za), st(zb)
    v = math.ceil(d0 / every) * every
    while v <= d1 + 1e-6:
        xx = X(Z0 - v); big = abs(v % label_every) < 1e-6
        o.append(line(xx, y - (2 if big else 1.2), xx, y + (2 if big else 1.2), 0.25))
        if big: o.append(text(xx, y + 5, f'{int(v // 1000)}+{int(v % 1000):03d}', 2.1, SOFT, 'middle'))
        v += every
    o.append(text(X(za) - 2, y + 1, 'STA.', 2.1, SOFT, 'end', ls=0.15))
    sh.add('Dimensions', '\n'.join(o))

# ---------------------------------------------------------------- the sheets
sheets = []
SCALES = [50, 100, 125, 150, 200, 250, 300, 500]
def schedule(sh, rows, x, y, wmax, hmax):
    cols = [('TAG', 12), ('EXHIBIT', 62), ('DATE', 44), ('ORIGIN', 62), ('SIDE', 10), ('STATION', 18), ('TABLE', 20)]
    rh = 4.4
    per = max(1, int((hmax - 12) // rh))
    ncol = math.ceil(len(rows) / per)
    tw = sum(c[1] for c in cols)
    while ncol * (tw + 8) > wmax and per < len(rows): per += 1; ncol = math.ceil(len(rows) / per)
    o = [text(x, y, 'EXHIBIT SCHEDULE', 3.6, INK, 'start', 'bold', font=FONTW, ls=0.12), line(x, y + 1.5, x + 60, y + 1.5, 0.4)]
    for c in range(ncol):
        cx = x + c * (tw + 8); cy = y + 6
        o.append(rect(cx, cy, tw, rh, 0.3, INK, FAINT))
        xx = cx
        for name, cw in cols:
            o.append(text(xx + 1.5, cy + 3.1, name, 2.1, INK, 'start', 'bold', ls=0.1)); xx += cw
        part = rows[c * per:(c + 1) * per]
        for i, s in enumerate(part):
            ry = cy + rh * (i + 1)
            o.append(line(cx, ry + rh, cx + tw, ry + rh, 0.1, FAINT))
            vals = [str(s['tag']), (s.get('short') or s['title']), s.get('date') or '', (s.get('eyebrow') or '').split(' · ')[0], 'L' if s['side'] < 0 else 'R', f'{st(s["z"]):.3f}', s.get('game') or '—']
            xx = cx
            for (name, cw), v in zip(cols, vals):
                lim = int(cw / 1.05)
                v = v if len(v) <= lim else v[:lim - 1] + '…'
                o.append(text(xx + 1.5, ry + 3.1, v, 2.1, INK if name != 'TAG' else ACC, 'start', 'bold' if name == 'TAG' else 'normal')); xx += cw
        o.append(rect(cx, cy, tw, rh * (len(part) + 1), 0.3))
        xx = cx
        for name, cw in cols[:-1]:
            xx += cw; o.append(line(xx, cy, xx, cy + rh * (len(part) + 1), 0.12, FAINT))
    sh.add('Tables', '\n'.join(o))

def legend(sh, x, y):
    o = [text(x, y, 'LEGEND', 2.6, INK, 'start', 'bold', ls=0.15)]
    items = [('poche', 'WALL'), ('plinth', 'EXHIBIT PLINTH WITH TAG'), ('plaque', 'PLAQUE (AISLE FACE)'), ('dash', 'OVERHEAD: BEAM, BANNER, ARCH'), ('shelf', 'BOOK SHELVING, 0.340 DEEP')]
    for i, (kind, lab) in enumerate(items):
        xi = x + (i % 3) * 52; yi = y + 4 + (i // 3) * 7
        if kind == 'poche': o.append(rect(xi, yi, 8, 3, 0.3, INK, 'url(#poche)'))
        if kind == 'plinth': o.append(rect(xi, yi, 8, 3.4, 0.3, INK, BG)); o.append(circle(xi + 4, yi + 1.7, 1.4, 0.25, INK, BG))
        if kind == 'plaque': o.append(line(xi, yi + 1.5, xi + 8, yi + 1.5, 0.6, ACC))
        if kind == 'dash': o.append(line(xi, yi + 1.5, xi + 8, yi + 1.5, 0.25, SOFT, '1.5 0.8'))
        if kind == 'shelf': o.append(rect(xi, yi + 0.5, 8, 2, 0.2, SOFT))
        o.append(text(xi + 10, yi + 2.6, lab, 2.1, INK))
    sh.add('Annotations', '\n'.join(o))

# ---------------------------------------------------------------- breaking a long plan into rows
def breaks_for(za, zb, exs, k, avail):
    """Row breaks for the stretch za..zb, each row at most avail mm, broken midway between exhibits."""
    n = max(1, math.ceil((za - zb) * k / avail - 1e-9))
    if n == 1: return [za, zb]
    cands = [(exs[i]['z'] + exs[i + 1]['z']) / 2 for i in range(len(exs) - 1)]
    out = [za]
    for r in range(1, n):
        target = za - (za - zb) * r / n
        ok = [c for c in cands if c < out[-1] and (out[-1] - c) * k <= avail]
        if not ok: return None
        out.append(min(ok, key=lambda c: abs(c - target)))
    out.append(zb)
    if any((out[i] - out[i + 1]) * k > avail for i in range(len(out) - 1)): return None
    return out

def match_line(sh, X, Y, z, below):
    xx = X(z)
    sh.add('Annotations', line(xx, Y(-HALF) - 7, xx, Y(HALF) + 7, 0.4, ACC, '5 1.2 0.8 1.2'))
    sh.add('Annotations', text(xx + (-1.6 if below else 3.6), Y(0), 'MATCH LINE · ' + ('CONTINUED ON THE ROW BELOW' if below else 'CONTINUED FROM THE ROW ABOVE'), 2.0, ACC, 'middle', 'bold', rot=-90, ls=0.1))

def section_bubble(sh, x, y, letter, ref, arrow=None):
    o = [circle(x, y, 5, 0.45, ACC, BG), line(x - 5, y, x + 5, y, 0.25, ACC), text(x, y - 1, letter, 3.4, ACC, 'middle', 'bold', font=FONTW), text(x, y + 3.6, ref, 1.9, ACC, 'middle')]
    if arrow == 'up': o.append(f'<path d="M{x - 3:.2f},{y - 4:.2f} L{x:.2f},{y - 9:.2f} L{x + 3:.2f},{y - 4:.2f} z" fill="{ACC}"/>')
    if arrow == 'right': o.append(f'<path d="M{x + 4:.2f},{y - 3:.2f} L{x + 9:.2f},{y:.2f} L{x + 4:.2f},{y + 3:.2f} z" fill="{ACC}"/>')
    sh.add('Annotations', ''.join(o))

# ---------------------------------------------------------------- Hall L, the lobby
def lobby_sheet():
    za, zb = Z0, DIV[0] - 4.0  # the lobby, and a little of Wing I through its arch
    x0 = DX0 + 24; avail = DX1 - x0 - 8
    for sc in [25, 50, 75, 100]:
        k = 1000 / sc
        if (za - zb) * k <= avail: break
    sh = Sheet('A-100', 'Hall L floor plan: The Lobby', f'1:{sc} on ARCH D')
    sh.key = 0
    frame(sh)
    title_mark(sh, DX0, DY0 + 8, 'L', 'Hall L · The Lobby · floor plan',
               f'SCALE 1:{sc}  ·  {Z0 - DIV[0]:.3f} ENTRANCE WALL TO ARCH  ·  FOUR DESKS', 'A-100')
    y0 = DY0 + 44
    X, Y = plan(sh, za, zb, x0, y0, k)
    ybot = Y(HALF) + 0.3 * k
    stationing(sh, za, zb, X, ybot + 22, 1, 5)
    # Each desk's station from the entrance wall, and the arch's.
    dz = sorted(d_['z'] for d_ in DESKS)[::-1]
    prev = Z0
    for z_ in dz + [DIV[0]]:
        dim_h(sh, X(prev), X(z_), ybot + 12, f'{prev - z_:.3f}', True, None); prev = z_
    dim_v(sh, X(za) - 10, Y(-HALF), Y(HALF), '10.000', ext=X(za))
    # The desk schedule.
    ty = ybot + 40
    cols = [('DESK', 40), ('OPENS', 64), ('SIDE', 12), ('STATION', 20), ('SIZE', 28)]
    o = [text(DX0, ty, 'DESK SCHEDULE', 3.6, INK, 'start', 'bold', font=FONTW, ls=0.12)]
    tw = sum(c[1] for c in cols); rh = 5.4; cy = ty + 5
    o.append(rect(DX0, cy, tw, rh, 0.3, INK, FAINT))
    xx = DX0
    for n, cw in cols: o.append(text(xx + 1.5, cy + 3.7, n, 2.2, INK, 'start', 'bold', ls=0.1)); xx += cw
    for i, d_ in enumerate(DESKS):
        ry = cy + rh * (i + 1); ln, dp = DESK_SIZE.get(d_['id'], (1.6, 0.74))
        vals = [DESK_NAME.get(d_['id'], d_['id']), DESK_OPENS.get(d_['desk'], ''), 'L' if d_['side'] < 0 else 'R', f'{st(d_["z"]):.3f}', f'{ln:.3f} x {dp:.3f}']
        xx = DX0
        for (n, cw), v in zip(cols, vals): o.append(text(xx + 1.5, ry + 3.7, v, 2.5, ACC if n == 'DESK' else INK)); xx += cw
        o.append(line(DX0, ry + rh, DX0 + tw, ry + rh, 0.1, FAINT))
    o.append(rect(DX0, cy, tw, rh * (len(DESKS) + 1), 0.35))
    sh.add('Tables', '\n'.join(o))
    sh.add('Annotations', path(f'M{DX1 - 330:.2f},{DY0 + 21:.2f} L{DX1 - 290:.2f},{DY0 + 21:.2f}', 0.45, INK).replace('/>', ' marker-end="url(#arrow)"/>') + text(DX1 - 286, DY0 + 21.8, 'DIRECTION OF VISIT', 2.0, SOFT, ls=0.15))
    scale_bar(sh, DX1 - 330, DY0 + 6, k, sc)
    legend(sh, DX1 - 155, DY0 + 2)
    return sh

# ---------------------------------------------------------------- the wing plans
def wing_sheet(w, status=None):
    za, zb = EDGES[w - 1], EDGES[w]
    last = w == len(EDGES) - 1
    za2 = za + 2.0; zb2 = zb - (0 if last else 2.0)
    exw = [s for s in EX if s['wing'] == w]
    x0 = DX0 + 24; avail = DX1 - x0 - 8
    top0 = DY0 + 22; budget = (DY1 + 4) - top0
    sched_h = 12 + 4.4 * (math.ceil(len(exw) / 3) + 1)
    for sc in [50, 75, 100, 125, 150, 200, 250, 300]:
        k = 1000 / sc
        br = breaks_for(za2, zb2, exw, k, avail)
        if not br: continue
        row_h = 45 + 10.6 * k
        if (len(br) - 1) * row_h + sched_h <= budget: break
    sh = Sheet(f'A-10{w}', f'Wing {ROMAN[w - 1]} floor plan: {WING_NAME[w - 1]}', f'1:{sc} on ARCH D')
    sh.key = w
    if status: sh.status = status; sh.title += ' (proposed)'
    frame(sh)
    nrow = len(br) - 1
    title_mark(sh, DX0, DY0 + 8, f'{w}', f'Wing {ROMAN[w - 1]} · {WING_NAME[w - 1]} · floor plan',
               f'SCALE 1:{sc}  ·  {WING_DATES[w - 1].upper()}  ·  {za - zb:.3f} ' + ('ARCH TO CLOSED ARCH' if last else 'ARCH TO ARCH') + f'  ·  {len(exw)} EXHIBITS' + (f'  ·  IN {nrow} ROWS' if nrow > 1 else ''), f'A-10{w}')
    every, lab = (5, 10) if sc <= 75 else (10, 20) if sc <= 150 else (20, 50)
    rows = []
    for r in range(nrow):
        ra, rb = br[r], br[r + 1]
        top = top0 + r * row_h
        y0 = top + 14 + 0.3 * k
        X, Y = plan(sh, ra, rb, x0, y0, k)
        rows.append((ra, rb, X, Y))
        ybot = Y(HALF) + 0.3 * k
        stationing(sh, ra, rb, X, ybot + 20, every, lab)
        if r < nrow - 1: match_line(sh, X, Y, rb, True)
        if r > 0: match_line(sh, X, Y, ra, False)
        inrow = [s for s in exw if rb <= s['z'] <= ra]
        if r == 0 and inrow:
            dim_h(sh, X(za), X(inrow[0]['z']), ybot + 12, f'{za - inrow[0]["z"]:.3f} FROM ARCH', True, None)
            if len(inrow) > 1: dim_h(sh, X(inrow[0]['z']), X(inrow[1]['z']), ybot + 12, '5.500 TYP.', True, None)
            dim_v(sh, X(ra) - 10, Y(-HALF), Y(HALF), '10.000', ext=X(ra))
            if len(inrow) > 1 and sc <= 150:
                zm = (inrow[0]['z'] + inrow[1]['z']) / 2
                dim_v(sh, X(zm), Y(-1.9), Y(1.9), 'AISLE 3.800', ext=None)
        if r == nrow - 1 and inrow:
            dim_h(sh, X(inrow[-1]['z']), X(zb), ybot + 12, f'{inrow[-1]["z"] - zb:.3f}' + (' TO CLOSED ARCH' if last else ' TO ARCH'), True, None)
    def at(z):
        for ra, rb, X, Y in rows:
            if rb <= z <= ra: return X, Y
    if w == 1:
        zc = exw[1]['z'] - 2.75; X, Y = at(zc)
        sh.add('Annotations', line(X(zc), Y(-HALF) - 10, X(zc), Y(HALF) + 10, 0.35, ACC, '4 1.2 0.8 1.2'))
        section_bubble(sh, X(zc), Y(HALF) + 16, 'A', 'A-201', 'right')
        X, Y = at(DIV[1] + 8)
        sh.add('Annotations', line(X(DIV[1] + 20), Y(0), X(EDGES[1] - 2), Y(0), 0.35, ACC, '4 1.2 0.8 1.2'))
        section_bubble(sh, X(DIV[1] + 20) - 6, Y(0), 'D', 'A-201', 'up')
    if w == 2:
        d = DIV[1]; X, Y = at(d)
        section_bubble(sh, X(d) - 15, Y(1.2), 'B', 'A-201', 'right')
    if last and w == len(EDGES) - 1 and not status:
        X, Y = at(ZF + 6)
        section_bubble(sh, X(ZF + 7.5), Y(1.2), 'C', 'A-201', 'right')
    X, Y = rows[0][2], rows[0][3]
    sh.add('Annotations', path(f'M{DX1 - 330:.2f},{DY0 + 21:.2f} L{DX1 - 290:.2f},{DY0 + 21:.2f}', 0.45, INK).replace('/>', ' marker-end="url(#arrow)"/>') + text(DX1 - 286, DY0 + 21.8, 'DIRECTION OF VISIT', 2.0, SOFT, ls=0.15))
    scale_bar(sh, DX1 - 330, DY0 + 6, k, sc)
    schedule3(sh, exw, DX0, top0 + nrow * row_h + 4)
    legend(sh, DX1 - 155, DY0 + 2)
    return sh

def schedule3(sh, rows, x, y):
    cols = [('TAG', 11), ('EXHIBIT', 60), ('DATE', 42), ('ORIGIN', 54), ('SIDE', 9), ('STATION', 16), ('TABLE', 18)]
    rh = 4.4; tw = sum(c[1] for c in cols); per = math.ceil(len(rows) / 3); gap = (DX1 - DX0 - 3 * tw) / 2
    o = [text(x, y, 'EXHIBIT SCHEDULE', 3.6, INK, 'start', 'bold', font=FONTW, ls=0.12), line(x, y + 1.5, x + 60, y + 1.5, 0.4)]
    for c in range(3):
        part = rows[c * per:(c + 1) * per]
        if not part: continue
        cx = x + c * (tw + gap); cy = y + 6
        o.append(rect(cx, cy, tw, rh, 0.3, INK, FAINT))
        xx = cx
        for name, cw in cols: o.append(text(xx + 1.5, cy + 3.1, name, 2.0, INK, 'start', 'bold', ls=0.1)); xx += cw
        for i, s in enumerate(part):
            ry = cy + rh * (i + 1)
            o.append(line(cx, ry + rh, cx + tw, ry + rh, 0.1, FAINT))
            vals = [str(s['tag']), (s.get('short') or s['title']), s.get('date') or '', (s.get('eyebrow') or '').split(' · ')[0], 'L' if s['side'] < 0 else 'R', f'{st(s["z"]):.3f}', s.get('game') or '—']
            xx = cx
            for (name, cw), v in zip(cols, vals):
                lim = int(cw / 1.0)
                v = v if len(v) <= lim else v[:lim - 1] + '…'
                o.append(text(xx + 1.5, ry + 3.1, v, 2.0, ACC if name == 'TAG' else INK, 'start', 'bold' if name == 'TAG' else 'normal')); xx += cw
        o.append(rect(cx, cy, tw, rh * (len(part) + 1), 0.3))
        xx = cx
        for name, cw in cols[:-1]: xx += cw; o.append(line(xx, cy, xx, cy + rh * (len(part) + 1), 0.12, FAINT))
    sh.add('Tables', '\n'.join(o))

# ----- A-000 cover: key plan in two rows, wing schedule, sheet index, hall data
def cover():
    sh = Sheet('A-000', 'Cover sheet, key plan and sheet index', 'KEY PLAN 1:500')
    sh.key = 'all'
    frame(sh)
    sh.add('Annotations', text(DX0, DY0 + 18, 'LIBRARIUM ARCHIVES', 16, ACC, 'start', 'bold', font=FONTW, ls=0.08))
    sh.add('Annotations', text(DX0, DY0 + 29, 'A PLAYABLE MUSEUM OF BOARD AND CARD GAMES · THE HALL AS BUILT · RELEASE ' + REV.upper(), 4.2, INK, ls=0.1))
    sh.add('Annotations', text(DX0, DY0 + 36, f'{len(EX)} exhibits in six wings, past a lobby of four desks · one gallery {LEN:.1f} m long, 10.0 m wide and 5.0 m high · six open arches and a closed arch at the far end', 3.2, SOFT))
    sc = 500; k = 1000 / sc; x0 = DX0 + 14; avail = DX1 - x0 - 6
    br = breaks_for(Z0, ZF, EX, k, avail)
    title_mark(sh, DX0, DY0 + 52, '1', 'Key plan · the whole hall', f'SCALE 1:{sc} · IN {len(br) - 1} ROWS', 'A-000')
    row_h = 64
    for r in range(len(br) - 1):
        ra, rb = br[r], br[r + 1]
        y0 = DY0 + 84 + r * row_h
        X, Y = plan(sh, ra, rb, x0, y0, k, labels=False, detail=False, show_names=False)
        for i in range(-1, 6): # -1: the lobby
            ea, eb = LOBBY_EDGES if i < 0 else (EDGES[i], EDGES[i + 1])
            a, b = min(ea, ra), max(eb, rb)
            if a - b < 1: continue
            xm = (X(a) + X(b)) / 2
            sh.add('Annotations', path(f'M{X(a) + 0.6:.2f},{y0 - 5:.2f} L{X(a) + 0.6:.2f},{y0 - 8:.2f} L{X(b) - 0.6:.2f},{y0 - 8:.2f} L{X(b) - 0.6:.2f},{y0 - 5:.2f}', 0.3, INK))
            cont = '' if (a == ea and b == eb) else ' (CONT.)'
            sh.add('Annotations', text(xm, y0 - 14, ('HALL L' if i < 0 else f'WING {ROMAN[i]}') + cont, 3.2, INK, 'middle', 'bold', font=FONTW))
            sh.add('Annotations', text(xm, y0 - 10, ('THE LOBBY · SHEET A-100' if i < 0 else f'{WING_NAME[i].upper()} · SHEET A-10{i + 1}'), 2.0, ACC, 'middle', ls=0.08))
        stationing(sh, ra, rb, X, Y(HALF) + 9, 10, 50)
        if r < len(br) - 2: match_line(sh, X, Y, rb, True)
        if r > 0: match_line(sh, X, Y, ra, False)
    scale_bar(sh, x0, DY0 + 84 + (len(br) - 1) * row_h - 18, k, 500)
    ty = DY0 + 84 + (len(br) - 1) * row_h + 4
    cols = [('WING', 14), ('NAME', 64), ('PERIOD', 40), ('SHEET', 15), ('FROM STA.', 20), ('TO STA.', 20), ('LENGTH', 18), ('EXHIBITS', 17)]
    o = [text(DX0, ty, 'WING SCHEDULE', 3.6, INK, 'start', 'bold', font=FONTW, ls=0.12)]
    tw = sum(c[1] for c in cols); rh = 5.4; cy = ty + 5
    o.append(rect(DX0, cy, tw, rh, 0.3, INK, FAINT))
    xx = DX0
    for n, cw in cols: o.append(text(xx + 1.5, cy + 3.7, n, 2.2, INK, 'start', 'bold', ls=0.1)); xx += cw
    for i in range(7): # the lobby, then the six wings
        ry = cy + rh * (i + 1)
        if i == 0: vals = ['L', 'The Lobby', 'Four desks', 'A-100', f'{st(Z0):.3f}', f'{st(DIV[0]):.3f}', f'{Z0 - DIV[0]:.3f}', '—']
        else: j = i - 1; vals = [ROMAN[j], WING_NAME[j], WING_DATES[j], f'A-10{j + 1}', f'{st(EDGES[j]):.3f}', f'{st(EDGES[j + 1]):.3f}', f'{EDGES[j] - EDGES[j + 1]:.3f}', str(len([e_ for e_ in EX if e_['wing'] == j + 1]))]
        xx = DX0
        for (n, cw), v in zip(cols, vals): o.append(text(xx + 1.5, ry + 3.7, v, 2.5, ACC if n == 'SHEET' else INK)); xx += cw
        o.append(line(DX0, ry + rh, DX0 + tw, ry + rh, 0.1, FAINT))
    ry = cy + rh * 8; xx = DX0
    for (n, cw), v in zip(cols, ['', 'THE HALL', '', '', '0.000', f'{LEN:.3f}', f'{LEN:.3f}', str(len(EX))]): o.append(text(xx + 1.5, ry + 3.7, v, 2.5, INK, 'start', 'bold')); xx += cw
    o.append(rect(DX0, cy, tw, rh * 9, 0.35))
    sh.add('Tables', '\n'.join(o))
    sx = DX0 + tw + 20
    idx = [('A-000', 'Cover sheet, key plan and sheet index'), ('A-100', 'Hall L floor plan: The Lobby')] + [(f'A-10{i + 1}', f'Wing {ROMAN[i]} floor plan: {WING_NAME[i]}') for i in range(len(EDGES) - 1)] + [('A-201', 'Sections A-A and D-D, elevations B and C'), ('A-501', "Details: plinth, Augur's Desk, lectern, banner")]
    o = [text(sx, ty, 'SHEET INDEX', 3.6, INK, 'start', 'bold', font=FONTW, ls=0.12)]
    for i, (n, t_) in enumerate(idx):
        yy = cy + 3.7 + i * 5.4
        o.append(text(sx, yy, n, 2.6, ACC, 'start', 'bold')); o.append(text(sx + 16, yy, t_, 2.6, INK)); o.append(line(sx, yy + 1.7, sx + 112, yy + 1.7, 0.1, FAINT))
    sh.add('Tables', '\n'.join(o))
    hx = sx + 130
    data = [('Clear width between walls', '10.000'), ('Clear height to ceiling', '5.000'), ('Ceiling beams', '0.280 deep, 3.200 centres'), ('Book shelving, both walls', '0.340 deep, 7 shelves'),
            ('Plinth', '1.900 x 1.300, top +1.000'), ('Plinth centre from axis', '2.550, sides alternate'), ('Clear aisle', '3.800'), ('Exhibit spacing', '5.500'),
            ('Arch opening', '3.000 (2.400 clear)'), ('Visitor eye height', '+1.620')]
    o = [text(hx, ty, 'HALL DATA', 3.6, INK, 'start', 'bold', font=FONTW, ls=0.12)]
    for i, (a, b) in enumerate(data):
        yy = cy + 3.7 + i * 5.4
        o.append(text(hx, yy, a, 2.5, INK)); o.append(text(hx + 120, yy, b, 2.5, ACC, 'end')); o.append(line(hx, yy + 1.7, hx + 120, yy + 1.7, 0.1, FAINT))
    sh.add('Tables', '\n'.join(o))
    # How the hall is laid out, as a typical bay at 1:200 with its rule spelled out.
    by = cy + rh * 9 + 22
    title_mark(sh, DX0, by, '2', 'Typical bay · how the stops are placed', 'SCALE 1:100 · WING I, FROM THE LOBBY\'S ARCH THROUGH THE ARCH INTO WING II', 'A-101')
    k2 = 10; za_ = DIV[0] + 1.5; zb_ = DIV[1] - 14
    X, Y = plan(sh, za_, zb_, DX0 + 24, by + 22, k2, labels=True, detail=True, show_names=True)
    ybot = Y(HALF) + 0.3 * k2
    e1 = [s for s in EX if zb_ <= s['z'] <= za_]
    dim_h(sh, X(DIV[0]), X(e1[0]['z']), ybot + 14, '7.000 FROM ARCH', True, ybot + 6)
    for a_, b_ in zip(e1, e1[1:]):
        if a_['wing'] == b_['wing']: dim_h(sh, X(a_['z']), X(b_['z']), ybot + 14, '5.500', True, ybot + 6)
    w1 = [s for s in e1 if s['wing'] == 1]; w2 = [s for s in e1 if s['wing'] == 2]
    dim_h(sh, X(w1[-1]['z']), X(DIV[1]), ybot + 14, '10.500 TO ARCH', True, ybot + 6)
    if w2: dim_h(sh, X(DIV[1]), X(w2[0]['z']), ybot + 14, f"{DIV[1] - w2[0]['z']:.3f} FROM ARCH", True, ybot + 6)
    scale_bar(sh, DX0 + 24, ybot + 30, k2, 100)
    legend(sh, DX1 - 155, ybot + 26)
    return sh

# ----- A-201 sections and elevations
def plinth_elev(o, X, Yh, x_left, k, cut=False, plaque=True):
    f = 'url(#poche)' if cut else BG
    sw = 0.4 if cut else 0.28
    o.append(rect(X(x_left), Yh(0.12), 1.9 * k if not cut else 1.3 * k, 0.12 * k, sw, INK, f))
    wbody = (1.75 if not cut else 1.15)
    o.append(rect(X(x_left) + 0.075 * k, Yh(0.96), wbody * k, 0.84 * k, sw, INK, f))
    o.append(rect(X(x_left), Yh(1.0), (1.9 if not cut else 1.3) * k, 0.05 * k, sw, INK, f))

def sections():
    sh = Sheet('A-201', 'Sections and elevations', 'AS NOTED')
    sh.key = 1
    frame(sh)
    # Section A-A at 1:25, across the hall in Wing I, looking toward the far end.
    k = 40; ox = DX0 + 26; fy = DY0 + 250
    X = lambda hx: ox + (hx + HALF) * k
    Yh = lambda h: fy - h * k
    title_mark(sh, DX0, DY0 + 8, 'A', 'Section A-A · across the hall', 'SCALE 1:25 · WING I, LOOKING TOWARD THE FAR END', 'A-101')
    o = [rect(X(-HALF) - 0.3 * k, Yh(HH) - 0.3 * k, (2 * HALF + 0.6) * k, 0.3 * k, 0.4, INK, 'url(#poche)'),
         rect(X(-HALF) - 0.3 * k, fy, (2 * HALF + 0.6) * k, 0.3 * k, 0.4, INK, 'url(#poche)')]
    for s in (-1, 1): o.append(rect(X(HALF) if s > 0 else X(-HALF) - 0.3 * k, Yh(HH), 0.3 * k, HH * k, 0.4, INK, 'url(#poche)'))
    sh.add('Walls', '\n'.join(o))
    sv = []
    shelves = [0.32, 0.98, 1.64, 2.3, 2.96, 3.62, 4.28]
    for s in (-1, 1):
        xin, xo = X(s * (HALF - 0.34)), X(s * HALF); xl = min(xin, xo); wd = abs(xo - xin)
        sv.append(rect(xl, Yh(4.32), wd, 4.32 * k, 0.15, SOFT, 'none', '1.2 0.7'))
        for y in shelves:
            sv.append(rect(xl, Yh(y), wd, 0.035 * k, 0.25, INK, INK))
            if y < 4.2:
                for j, (bw, bh) in enumerate(((0.3, 0.46), (0.26, 0.4), (0.3, 0.5))):
                    pass
                sv.append(rect(xl + (0.02 * k if s < 0 else wd - 0.3 * k - 0.02 * k), Yh(y + 0.035 + 0.46), 0.3 * k, 0.46 * k, 0.15, SOFT))
    sh.add('Shelving', '\n'.join(sv))
    ov = [rect(X(-HALF), Yh(HH), 2 * HALF * k, 0.28 * k, 0.3, INK), text(X(0), Yh(HH - 0.28) + 4.5, 'CEILING BEAM 0.300 x 0.280 AT 3.200 CENTRES, BEYOND', 2.4, SOFT, 'middle', ls=0.08),
          rect(X(-2.8), Yh(4.35), 5.6 * k, 1.2 * k, 0.3, SOFT, 'none', '2 1'), text(X(0), Yh(3.75) + 1, 'WING I BANNER BEYOND, 5.600 x 1.200, CENTRE +3.750', 2.4, SOFT, 'middle', ls=0.08)]
    for s in (-1, 1): ov.append(line(X(s * 2.5), Yh(HH - 0.28), X(s * 2.5), Yh(4.35), 0.25, SOFT, '0.8 0.6'))
    sh.add('Overhead', '\n'.join(ov))
    ex = []
    # The left plinth is cut (the cut falls through exhibit 102's neighbour on the left); the right one is seen beyond.
    cx = -2.55
    ex.append(rect(X(cx - 0.65), Yh(0.12), 1.3 * k, 0.12 * k, 0.45, INK, 'url(#poche)'))
    ex.append(rect(X(cx - 0.575), Yh(0.96), 1.15 * k, 0.84 * k, 0.45, INK, 'url(#poche)'))
    ex.append(rect(X(cx - 0.65), Yh(1.0), 1.3 * k, 0.05 * k, 0.45, INK, 'url(#poche)'))
    ex.append(rect(X(cx + 0.575), Yh(0.775), 0.02 * k, 0.19 * k, 0.3, ACC, ACC))
    cx = 2.55
    ex.append(rect(X(cx - 0.65), Yh(0.12), 1.3 * k, 0.12 * k, 0.3, INK, BG)); ex.append(rect(X(cx - 0.575), Yh(0.96), 1.15 * k, 0.84 * k, 0.3, INK, BG)); ex.append(rect(X(cx - 0.65), Yh(1.0), 1.3 * k, 0.05 * k, 0.3, INK, BG))
    ex.append(rect(X(cx - 0.578) - 0.02 * k, Yh(0.775), 0.02 * k, 0.19 * k, 0.3, ACC, ACC))
    for c_ in (-2.55, 2.55):
        ex.append(rect(X(c_ - 0.55), Yh(1.45), 1.1 * k, 0.45 * k, 0.25, SOFT, 'none', '1.5 0.8'))
        ex.append(text(X(c_), Yh(1.24), 'GAME TABLE (VARIES)', 2.3, SOFT, 'middle'))
    ex.append(text(X(-2.55), Yh(0.5) + 1, 'PLINTH, CUT', 2.6, INK, 'middle', 'bold'))
    ex.append(text(X(2.55), Yh(0.5) + 1, 'PLINTH BEYOND', 2.6, INK, 'middle'))
    ex.append(rect(X(-0.8), Yh(0.012), 1.6 * k, 0.012 * k, 0.25, SOFT, SOFT))
    ex.append(text(X(0), fy - 1.5 - 0.012 * k, 'RUNNER 1.600', 2.2, SOFT, 'middle'))
    # A visitor at the eye height the camera uses.
    vx = 0.35
    ex.append(circle(X(vx), Yh(1.62), 0.11 * k, 0.35))
    ex.append(line(X(vx), Yh(1.51), X(vx), Yh(0.9), 0.4)); ex.append(line(X(vx - 0.25), Yh(1.3), X(vx + 0.25), Yh(1.3), 0.4))
    ex.append(line(X(vx), Yh(0.9), X(vx - 0.16), fy, 0.4)); ex.append(line(X(vx), Yh(0.9), X(vx + 0.16), fy, 0.4))
    ex.append(line(X(vx) + 0.11 * k, Yh(1.62), X(2.0), Yh(1.62), 0.25, ACC, '1.4 0.8'))
    ex.append(text(X(vx) + 0.11 * k + 2, Yh(1.62) - 1.5, 'EYE LINE (CAMERA)', 2.2, ACC))
    sh.add('Exhibits', '\n'.join(ex))
    lv = []
    for h, lab in ((0, 'F.F.L. 0.000'), (1.0, 'PLINTH TOP +1.000'), (1.62, 'EYE +1.620'), (3.75, 'BANNER CENTRE +3.750'), (4.28, 'TOP SHELF +4.280'), (HH, 'CEILING +5.000')):
        yy = Yh(h); xr_ = X(HALF) + 0.3 * k + 8
        lv.append(line(X(HALF) + 0.3 * k + 1, yy, xr_ + 34, yy, 0.15, SOFT, '1 0.6'))
        lv.append(path(f'M{xr_:.2f},{yy:.2f} l-1.8,-2.6 l3.6,0 z', 0.3, INK, INK))
        lv.append(text(xr_ + 3, yy - 1, lab, 2.5, INK))
    sh.add('Dimensions', '\n'.join(lv))
    yd = fy + 0.3 * k
    dim_h(sh, X(-HALF), X(HALF), yd + 18, '10.000 CLEAR BETWEEN WALLS', True, yd + 2)
    dim_h(sh, X(-HALF), X(-HALF + 0.34), yd + 9, '0.340', True, yd + 2)
    dim_h(sh, X(-HALF + 0.34), X(-3.2), yd + 9, '1.460', True, yd + 2)
    dim_h(sh, X(-3.2), X(-1.9), yd + 9, '1.300', True, yd + 2)
    dim_h(sh, X(-1.9), X(1.9), yd + 9, 'AISLE 3.800', True, yd + 2)
    dim_h(sh, X(1.9), X(3.2), yd + 9, '1.300', True, yd + 2)
    dim_h(sh, X(3.2), X(HALF - 0.34), yd + 9, '1.460', True, yd + 2)
    dim_v(sh, X(-HALF) - 0.3 * k - 9, fy, Yh(HH), '5.000', ext=X(-HALF) - 0.3 * k)
    sv2 = []
    for a_, b_ in zip([0] + shelves, shelves):
        pass
    dim_v(sh, X(-HALF) - 0.3 * k - 4, Yh(0.98), Yh(1.64), '0.660', ext=None)
    scale_bar(sh, X(-HALF), yd + 30, k, 25)
    # Elevations B and C at 1:50, in a column to the right.
    def arch_elev(oxx, ty, label, name, closed):
        k3 = 20
        Xa = lambda hx: oxx + (hx + HALF) * k3
        fy2 = ty + 24 + HH * k3
        Ya = lambda h: fy2 - h * k3
        title_mark(sh, oxx - 22, ty, label, name, 'SCALE 1:50 · ' + ('FROM WING I, ON THE ARCH TO WING II' if not closed else 'FROM INSIDE WING VI'), 'A-102' if not closed else 'A-106')
        o = [line(Xa(-HALF) - 4, fy2, Xa(HALF) + 4, fy2, 0.6)]
        if not closed:
            for s in (-1, 1):
                x1, x2 = Xa(s * 1.5), Xa(s * HALF)
                o.append(rect(min(x1, x2), Ya(HH), abs(x2 - x1), HH * k3, 0.4, INK, 'url(#poche)'))
            r = 1.3 * k3
            o.append(path(f'M{Xa(-1.5):.2f},{Ya(3.2):.2f} L{Xa(-1.3):.2f},{Ya(3.2):.2f} A{r:.2f},{r:.2f} 0 0 1 {Xa(1.3):.2f},{Ya(3.2):.2f} L{Xa(1.5):.2f},{Ya(3.2):.2f} L{Xa(1.5):.2f},{Ya(HH):.2f} L{Xa(-1.5):.2f},{Ya(HH):.2f} Z', 0.4, INK, 'url(#poche)'))
            o.append(rect(Xa(-0.8), Ya(4.82), 1.6 * k3, 0.4 * k3, 0.35, ACC, BG))
            o.append(text(Xa(0), Ya(4.62) + 1, 'STRATEGY TAKES THE TABLE', 1.7, ACC, 'middle', 'bold'))
        else:
            o.append(rect(Xa(-HALF), Ya(HH), 2 * HALF * k3, HH * k3, 0.4, INK, 'url(#poche)'))
            o.append(path(f'M{Xa(-1.2):.2f},{fy2:.2f} L{Xa(-1.2):.2f},{Ya(3.2):.2f} A{1.2 * k3:.2f},{1.2 * k3:.2f} 0 0 1 {Xa(1.2):.2f},{Ya(3.2):.2f} L{Xa(1.2):.2f},{fy2:.2f} Z', 0.4, INK, BG))
            o.append(rect(Xa(-0.9), Ya(1.775), 1.8 * k3, 0.45 * k3, 0.35, ACC, BG))
            o.append(text(Xa(0), Ya(1.62), 'LIBRARIUM GAMES', 2.0, ACC, 'middle', 'bold'))
            o.append(text(Xa(0), Ya(1.45), 'DIFFERENT FABLES FOR DIFFERENT TABLES', 1.1, ACC, 'middle'))
            o.append(line(Xa(-1.2), Ya(0.95), Xa(1.2), Ya(0.95), 0.7, ACC, '1.6 0.8'))
            o.append(text(Xa(1.4) + 2, Ya(0.95) + 1, 'ROPE +0.950, 0.600 IN FRONT', 2.1, ACC))
        o.append(path(f'M{Xa(-1.39):.2f},{Ya(3.2):.2f} A{1.39 * k3:.2f},{1.39 * k3:.2f} 0 0 1 {Xa(1.39):.2f},{Ya(3.2):.2f} L{Xa(1.21):.2f},{Ya(3.2):.2f} A{1.21 * k3:.2f},{1.21 * k3:.2f} 0 0 0 {Xa(-1.21):.2f},{Ya(3.2):.2f} Z', 0.35, INK, SOFT))
        for s in (-1, 1): o.append(rect(Xa(s * 1.3) - 0.1 * k3, Ya(3.2), 0.2 * k3, 3.2 * k3, 0.35, INK, SOFT))
        sh.add('Walls', '\n'.join(o))
        if not closed:
            dim_h(sh, Xa(-1.2), Xa(1.2), fy2 + 5, '2.400 CLEAR', True, None)
            for a_, b_, lab in ((-HALF, -1.5, '3.500'), (-1.5, 1.5, '3.000'), (1.5, HALF, '3.500')): dim_h(sh, Xa(a_), Xa(b_), fy2 + 12, lab, True, fy2)
        else:
            dim_h(sh, Xa(-1.2), Xa(1.2), fy2 + 5, '2.400 RECESS', True, None)
            dim_h(sh, Xa(-HALF), Xa(HALF), fy2 + 12, '10.000', True, fy2)
        dim_v(sh, Xa(-HALF) - 6, fy2, Ya(3.2), '3.200 SPRING', ext=Xa(-1.4))
        dim_v(sh, Xa(-HALF) - 13, fy2, Ya(HH), '5.000', ext=Xa(-HALF))
        sh.add('Annotations', text(Xa(0), fy2 + 19, 'WALLS 0.400 THICK · STONE FRAME ON BOTH FACES · ARCH R 1.300' if not closed else 'CLOSED UNTIL THE NEXT WING OPENS · ARCH R 1.200', 2.1, SOFT, 'middle', ls=0.1))
    cx_ = DX0 + 26 + 10.6 * k + 62
    arch_elev(cx_ + 22, DY0 + 8, 'B', 'Elevation B · arch between wings', False)
    arch_elev(cx_ + 22, DY0 + 160, 'C', 'Elevation C · closed arch, far end', True)
    scale_bar(sh, cx_ + 2, DY0 + 312, 20, 50)
    # Section D-D at 1:50, along the axis through the arch from Wing I into Wing II, looking toward the left wall.
    k4 = 20; d = DIV[1]; zA, zB = d + 20, d - 16.5
    ox4 = DX0 + 24; fy4 = DY0 + 470
    Xd = lambda z: ox4 + (zA - z) * k4
    Yd = lambda h: fy4 - h * k4
    title_mark(sh, DX0, DY0 + 334, 'D', 'Section D-D · along the hall, through an arch', 'SCALE 1:50 · ON THE AXIS FROM THE END OF WING I INTO WING II, LOOKING TOWARD THE LEFT WALL', 'A-101')
    o = [rect(Xd(zA), fy4, (zA - zB) * k4, 0.3 * k4, 0.4, INK, 'url(#poche)'), rect(Xd(zA), Yd(HH) - 0.3 * k4, (zA - zB) * k4, 0.3 * k4, 0.4, INK, 'url(#poche)')]
    z = Z0 - 1
    while z > zB:
        if z < zA: o.append(rect(Xd(z) - 0.15 * k4, Yd(HH), 0.3 * k4, 0.28 * k4, 0.3, INK, 'url(#poche)'))
        z -= 3.2
    # The span over the opening is cut above the crown (+4.500); the jambs, columns and the arch's left half are seen beyond.
    o.append(rect(Xd(d) - 0.2 * k4, Yd(HH), 0.4 * k4, HH * k4, 0.3, INK))
    o.append(rect(Xd(d) - 0.2 * k4, Yd(HH), 0.4 * k4, (HH - 4.5) * k4, 0.45, INK, 'url(#poche)'))
    for f in (0.22, -0.22):
        o.append(rect(Xd(d + f) - 0.1 * k4, Yd(3.2), 0.2 * k4, 3.2 * k4, 0.3, INK, SOFT))
        o.append(rect(Xd(d + f) - 0.09 * k4, Yd(4.59), 0.18 * k4, 0.18 * k4, 0.3, INK, SOFT))
        o.append(line(Xd(d + f), Yd(3.2), Xd(d + f), Yd(4.41), 0.2, SOFT, '1 0.6'))
    o.append(rect(Xd(d + 0.24), Yd(4.82), 0.04 * k4, 0.4 * k4, 0.3, ACC, ACC))
    sh.add('Walls', '\n'.join(o))
    o = []
    for y in shelves: o.append(line(Xd(zA), Yd(y), Xd(d + 0.2), Yd(y), 0.15, FAINT)); o.append(line(Xd(d - 0.2), Yd(y), Xd(zB), Yd(y), 0.15, FAINT))
    z = Z0
    while z > zB:
        if z < zA and abs(z - d) > 0.3: o.append(line(Xd(z), Yd(0), Xd(z), Yd(4.3), 0.12, FAINT))
        z -= 1.6
    sh.add('Shelving', '\n'.join(o))
    o = []
    for bz in (d - 3.6,):
        o.append(rect(Xd(bz) - 0.03 * k4, Yd(4.35), 0.06 * k4, 1.2 * k4, 0.3, INK, INK))
        o.append(line(Xd(bz), Yd(4.35), Xd(bz), Yd(HH - 0.28), 0.25, SOFT, '0.8 0.6'))
        o.append(text(Xd(bz) + 2, Yd(3.75) + 1, 'WING II BANNER, CUT', 2.2, SOFT))
    sh.add('Overhead', '\n'.join(o))
    o = []
    for s_ in EX:
        if not (zB + 1 <= s_['z'] <= zA - 1) or s_['side'] > 0: continue
        z = s_['z']
        o.append(rect(Xd(z + 0.95), Yd(0.12), 1.9 * k4, 0.12 * k4, 0.3, INK, BG)); o.append(rect(Xd(z + 0.875), Yd(0.96), 1.75 * k4, 0.84 * k4, 0.3, INK, BG)); o.append(rect(Xd(z + 0.95), Yd(1.0), 1.9 * k4, 0.05 * k4, 0.3, INK, BG))
        o.append(rect(Xd(z + 0.31), Yd(0.775), 0.62 * k4, 0.19 * k4, 0.3, ACC, ACC))
        o.append(rect(Xd(z + 0.55), Yd(1.45), 1.1 * k4, 0.45 * k4, 0.2, SOFT, 'none', '1.2 0.7'))
        o.append(text(Xd(z), Yd(1.6), f"{s_['tag']} · {(s_.get('short') or s_['title']).upper()}", 2.3, INK, 'middle', 'bold'))
    vz = d + 6
    o.append(circle(Xd(vz), Yd(1.62), 0.11 * k4, 0.3)); o.append(line(Xd(vz), Yd(1.51), Xd(vz), Yd(0.9), 0.35)); o.append(line(Xd(vz - 0.22), Yd(1.3), Xd(vz + 0.22), Yd(1.3), 0.35))
    o.append(line(Xd(vz), Yd(0.9), Xd(vz - 0.15), fy4, 0.35)); o.append(line(Xd(vz), Yd(0.9), Xd(vz + 0.15), fy4, 0.35))
    o.append(rect(Xd(zA), Yd(0.012) - 0.4, (zA - zB) * k4, 0.4, 0.15, SOFT, SOFT))
    sh.add('Exhibits', '\n'.join(o))
    sh.add('Annotations', text(Xd(d) + 9, Yd(2.0), 'ARCH, WING I TO WING II', 2.4, INK, 'start', 'bold', ls=0.1))
    sh.add('Annotations', text(Xd(d) + 9, Yd(1.7) + 1.5, 'SPAN CUT ABOVE THE CROWN +4.500', 2.1, SOFT))
    sh.add('Annotations', text(Xd(d) - 5, Yd(4.62) + 1, 'WING SIGN +4.620', 2.1, ACC, 'end'))
    for zz in (zA, zB):
        sh.add('Annotations', line(Xd(zz), Yd(HH) - 0.3 * k4 - 3, Xd(zz), fy4 + 0.3 * k4 + 3, 0.3, SOFT, '4 1 0.8 1'))
    yb = fy4 + 0.3 * k4
    exl = [s_ for s_ in EX if zB <= s_['z'] <= zA]
    w1 = [s_ for s_ in exl if s_['wing'] == 1]; w2 = [s_ for s_ in exl if s_['wing'] == 2]
    for a_, b_ in zip(exl, exl[1:]):
        if a_['wing'] == b_['wing']: dim_h(sh, Xd(a_['z']), Xd(b_['z']), yb + 8, '5.500', True, yb + 1)
    dim_h(sh, Xd(w1[-1]['z']), Xd(d), yb + 8, f"{w1[-1]['z'] - d:.3f} TO ARCH", True, yb + 1)
    dim_h(sh, Xd(d), Xd(w2[0]['z']), yb + 8, f"{d - w2[0]['z']:.3f} FROM ARCH", True, yb + 1)
    stationing(sh, zA, zB, Xd, yb + 16, 1, 5)
    dim_v(sh, Xd(zA) - 6, fy4, Yd(HH), '5.000', ext=Xd(zA))
    dim_v(sh, Xd(zB) + 8, fy4, Yd(4.5), '4.500 CROWN', ext=Xd(d))
    scale_bar(sh, DX0 + 24, DY1 - 22, k4, 50)
    sh.add('Annotations', text(DX0 + 150, DY1 - 18, 'CEILING BEAMS, THE SPAN OVER THE ARCH AND THE BANNER ARE CUT. THE LEFT-HAND PLINTHS, THE ARCH COLUMNS AND THE SHELVING', 2.2, SOFT, ls=0.06))
    sh.add('Annotations', text(DX0 + 150, DY1 - 14, 'ARE SEEN BEYOND; PLINTHS ON THE RIGHT ARE BEHIND THE CUT AND NOT SHOWN. TAGS AS ON SHEETS A-101 AND A-102.', 2.2, SOFT, ls=0.06))
    return sh

# ----- A-501 details
def details():
    sh = Sheet('A-501', "Details: plinth, Augur's Desk, lectern, banner", 'AS NOTED')
    sh.key = 'all'
    frame(sh)
    k = 100
    ox, fy = DX0 + 16, DY0 + 182
    X = lambda x: ox + x * k; Yh = lambda h: fy - h * k
    title_mark(sh, DX0, DY0 + 8, '1', 'Exhibit plinth', f'SCALE 1:10 · ONE PER EXHIBIT, {len(EX)} IN ALL', 'A-101')
    o = [line(X(-0.1), fy, X(2.0), fy, 0.6), rect(X(0), Yh(0.12), 1.9 * k, 0.12 * k, 0.4), rect(X(0.075), Yh(0.96), 1.75 * k, 0.84 * k, 0.4), rect(X(0), Yh(1.0), 1.9 * k, 0.05 * k, 0.4),
         rect(X(0.95 - 0.31), Yh(0.775), 0.62 * k, 0.19 * k, 0.45, ACC, BG), text(X(0.95), Yh(0.69), 'BRASS PLAQUE · TITLE AND DATE', 2.6, ACC, 'middle'),
         rect(X(0.4), Yh(1.42), 1.1 * k, 0.42 * k, 0.25, SOFT, 'none', '1.5 0.8'), text(X(0.95), Yh(1.2), 'GAME TABLE: VARIES BY EXHIBIT', 2.6, SOFT, 'middle'),
         text(X(0.95), fy + 14, 'FRONT ELEVATION (AISLE FACE)', 2.8, INK, 'middle', 'bold', ls=0.1)]
    sh.add('Exhibits', '\n'.join(o))
    dim_h(sh, X(0), X(1.9), fy + 7, '1.900', True, fy)
    dim_v(sh, X(0) - 7, fy, Yh(1.0), '1.000', ext=X(0))
    dim_v(sh, X(1.9) + 7, fy, Yh(0.12), '0.120', ext=X(1.9))
    dim_v(sh, X(1.9) + 7, Yh(0.775), Yh(0.585), '0.190', ext=X(1.27))
    dim_v(sh, X(1.9) + 7, Yh(0.96), Yh(1.0), '', ext=X(1.9))
    sh.add('Dimensions', text(X(1.9) + 9, Yh(0.98) + 1, '0.050 CAP', 2.2, INK))
    ox2 = X(1.9) + 40
    X2 = lambda x: ox2 + x * k
    o = [line(X2(-0.1), fy, X2(1.4), fy, 0.6), rect(X2(0), Yh(0.12), 1.3 * k, 0.12 * k, 0.4), rect(X2(0.075), Yh(0.96), 1.15 * k, 0.84 * k, 0.4), rect(X2(0), Yh(1.0), 1.3 * k, 0.05 * k, 0.4),
         line(X2(1.3) + 0.6, Yh(0.775), X2(1.3) + 0.6, Yh(0.585), 1.0, ACC), text(X2(0.65), fy + 14, 'SIDE ELEVATION', 2.8, INK, 'middle', 'bold', ls=0.1), text(X2(1.3) + 3, Yh(0.68) + 1, 'AISLE', 2.2, ACC)]
    sh.add('Exhibits', '\n'.join(o))
    dim_h(sh, X2(0), X2(1.3), fy + 7, '1.300', True, fy)
    dim_h(sh, X2(0.075), X2(1.225), Yh(0.5), '1.150 BODY', True, None)
    px, py = X2(1.3) + 36, DY0 + 40
    o = [rect(px, py, 1.9 * k, 1.3 * k, 0.4, INK, BG), rect(px + 0.075 * k, py + 0.075 * k, 1.75 * k, 1.15 * k, 0.2, SOFT, 'none', '1.5 0.8'),
         line(px + 0.64 * k, py + 1.3 * k + 0.7, px + 1.26 * k, py + 1.3 * k + 0.7, 1.2, ACC),
         text(px + 0.95 * k, py + 1.3 * k + 6, 'AISLE FACE', 2.4, ACC, 'middle'), text(px + 0.95 * k, py + 1.3 * k + 16, 'PLAN', 2.8, INK, 'middle', 'bold', ls=0.1),
         circle(px + 0.95 * k, py + 0.65 * k, 6, 0.4, INK, BG), text(px + 0.95 * k, py + 0.65 * k + 1.5, '401', 4, INK, 'middle', 'bold', font=FONTW)]
    sh.add('Exhibits', '\n'.join(o))
    dim_h(sh, px, px + 1.9 * k, py - 5, '1.900 ALONG THE HALL', True, py)
    dim_v(sh, px + 1.9 * k + 8, py, py + 1.3 * k, '1.300 ACROSS', ext=px + 1.9 * k)
    sh.add('Annotations', text(px, py + 1.3 * k + 25, 'CENTRE 2.550 FROM THE HALL AXIS; THE AISLE FACE 1.900 FROM IT.', 2.4, SOFT))
    sh.add('Annotations', text(px, py + 1.3 * k + 29.5, 'STONE, CAPPED. A SPOTLIGHT 3.900 ABOVE, 0.900 TOWARD THE AISLE.', 2.4, SOFT))
    sh.add('Annotations', text(px, py + 1.3 * k + 34, 'THE TAG IS THE WING AND THE STOP: 401 = WING IV, FIRST EXHIBIT.', 2.4, SOFT))
    scale_bar(sh, DX0 + 5, fy + 30, k, 10)
    # Row 2: Games Desk at 1:10 (elevation and plan side by side), lectern at 1:10.
    gy = DY0 + 382; gx = DX0 + 16
    title_mark(sh, DX0, DY0 + 236, '2', "Augur's Desk", 'SCALE 1:10 · IN HALL L, THE LOBBY, THE FIRST DESK ON THE LEFT', 'A-100')
    Xg = lambda x: gx + x * k; Yg = lambda h: gy - h * k
    o = [line(Xg(-0.1), gy, Xg(2.12), gy, 0.6), rect(Xg(0.03), Yg(0.08), 1.96 * k, 0.08 * k, 0.4), rect(Xg(0.06), Yg(0.9), 1.9 * k, 0.82 * k, 0.4, INK, BG), rect(Xg(0), Yg(0.95), 2.02 * k, 0.05 * k, 0.4)]
    for xx in (0.16, 0.76, 1.36): o.append(rect(Xg(xx), Yg(0.78), 0.5 * k, 0.6 * k, 0.25, SOFT))
    o.append(text(Xg(1.01), gy + 14, 'FRONT ELEVATION (AISLE SIDE)', 2.8, INK, 'middle', 'bold', ls=0.1))
    sh.add('Fixtures', '\n'.join(o))
    dim_h(sh, Xg(0), Xg(2.02), gy + 7, '2.020 TOP', True, gy)
    dim_v(sh, Xg(0) - 7, gy, Yg(0.95), '0.950', ext=Xg(0))
    plx = Xg(2.02) + 22; ply = Yg(0.95)
    sh.add('Fixtures', rect(plx, ply, 2.02 * k, 0.76 * k, 0.4, INK, BG) + rect(plx + 0.06 * k, ply + 0.07 * k, 1.9 * k, 0.62 * k, 0.2, SOFT, 'none', '1.2 0.7')
           + line(plx + 0.2 * k, ply + 0.76 * k + 0.9, plx + 1.82 * k, ply + 0.76 * k + 0.9, 1.0, ACC))
    sh.add('Annotations', text(plx + 1.01 * k, ply + 0.76 * k + 6, 'AISLE FACE', 2.4, ACC, 'middle'))
    sh.add('Annotations', text(plx + 1.01 * k, ply + 0.76 * k + 14, 'PLAN', 2.8, INK, 'middle', 'bold', ls=0.1))
    dim_h(sh, plx, plx + 2.02 * k, ply - 5, '2.020', True, ply)
    dim_v(sh, plx + 2.02 * k + 7, ply, ply + 0.76 * k, '0.760', ext=plx + 2.02 * k)
    for i, t_ in enumerate(['CENTRE 3.050 LEFT OF THE AXIS, 5.700 FROM THE ENTRANCE WALL;', 'THE LONG FACE TURNS TO THE AISLE. ONLINE PLAY AND SAVED', 'GAMES ARE OPENED HERE (THE GAMES DESK OF EARLIER RELEASES).']):
        sh.add('Annotations', text(plx, ply + 0.76 * k + 22 + i * 4.5, t_, 2.4, SOFT))
    # Lectern, 1:10.
    lx = plx + 2.02 * k + 55; ly = gy
    title_mark(sh, lx - 20, DY0 + 236, '3', 'Finale lectern', 'SCALE 1:10 · ON THE AXIS, 4.500 BEFORE THE CLOSED ARCH', 'A-106')
    Xl = lambda x: lx + x * k; Yl = lambda h: ly - h * k
    a = 0.35
    def tilted(d_, h_, t_):
        pts = []
        for (u, v) in ((-d_ / 2, -t_ / 2), (d_ / 2, -t_ / 2), (d_ / 2, t_ / 2), (-d_ / 2, t_ / 2)):
            pts.append((u * math.cos(a) - v * math.sin(a), h_ + u * math.sin(a) + v * math.cos(a)))
        return 'M' + ' L'.join(f'{Xl(0.4 + p[0]):.2f},{Yl(p[1]):.2f}' for p in pts) + ' Z'
    o = [line(Xl(-0.1), ly, Xl(0.9), ly, 0.6), rect(Xl(0.15), Yl(0.06), 0.5 * k, 0.06 * k, 0.4), rect(Xl(0.29), Yl(1.0), 0.22 * k, 0.94 * k, 0.4, INK, BG),
         path(tilted(0.56, 1.08, 0.04), 0.4, INK, BG), path(tilted(0.44, 1.115, 0.03), 0.3, ACC), text(Xl(0.4), ly + 14, 'SIDE ELEVATION', 2.8, INK, 'middle', 'bold', ls=0.1),
         text(Xl(0.75), Yl(1.32), 'OPEN BOOK: THE CREDITS', 2.4, ACC)]
    sh.add('Fixtures', '\n'.join(o))
    dim_v(sh, Xl(-0.1) - 4, ly, Yl(1.08), '1.080', ext=Xl(0.2))
    dim_h(sh, Xl(0.15), Xl(0.65), ly + 7, '0.500 FOOT', True, ly)
    sh.add('Annotations', text(Xl(0.85), Yl(1.08) + 6, 'DESK 0.800 x 0.560, TILTED 20°', 2.4, INK))
    sh.add('Annotations', text(Xl(0.85), Yl(1.08) + 10.5, 'POST 0.220 SQUARE', 2.4, INK))
    # Banner at 1:20 across the foot of the sheet.
    k3 = 50; bx = DX0 + 16; by = DY1 - 26
    title_mark(sh, DX0, DY1 - 118, '4', 'Wing banner', 'SCALE 1:20 · 3.600 INTO EACH WING, CENTRED OVER THE AISLE', 'A-101')
    o = [rect(bx, by - 1.2 * k3, 5.6 * k3, 1.2 * k3, 0.45, INK, BG), rect(bx + 0.06 * k3, by - 1.2 * k3 + 0.06 * k3, 5.48 * k3, 1.08 * k3, 0.25, ACC),
         text(bx + 2.8 * k3, by - 0.56 * k3, 'THE MODERN BOARD GAME', 9, ACC, 'middle', 'bold', font=FONTW, ls=0.06), text(bx + 2.8 * k3, by - 0.3 * k3, 'WING V · C. 1840 CE – TODAY', 4.2, INK, 'middle', ls=0.12)]
    for s in (0.3, 5.3): o.append(line(bx + s * k3, by - 1.2 * k3, bx + s * k3, by - 1.2 * k3 - 0.4 * k3, 0.35, SOFT, '1 0.6'))
    sh.add('Fixtures', '\n'.join(o))
    dim_h(sh, bx, bx + 5.6 * k3, by + 7, '5.600', True, by)
    dim_v(sh, bx + 5.6 * k3 + 7, by, by - 1.2 * k3, '1.200', ext=bx + 5.6 * k3)
    nx = bx + 5.6 * k3 + 24
    for i, t_ in enumerate(['CENTRE AT +3.750, ON TWO BRASS CHAINS 5.000 APART TO THE CEILING.', 'ONE PER HALL: THE LOBBY\'S AT 6.600 FROM THE ENTRANCE; I TO VII 3.600 PAST', 'EACH WING\'S ARCH, FACING THE VISITOR WHO HAS JUST COME THROUGH.']):
        sh.add('Annotations', text(nx, by - 40 + i * 5, t_, 2.4, SOFT))
    for i, (wn, tl, dt) in enumerate(zip(ROMAN, WING_NAME, WING_DATES)):
        yy = by - 18 + i * 0 if False else by - 22 + (i // 2) * 7
        xx = nx + (i % 2) * 95
        sh.add('Tables', text(xx, yy, f'{wn}', 2.6, ACC, 'start', 'bold') + text(xx + 8, yy, f'{tl.upper()} · {dt}', 2.2, INK))
    scale_bar(sh, nx, by + 6, k3, 20)
    return sh

sheets = [cover(), lobby_sheet()] + [wing_sheet(w) for w in range(1, len(EDGES))] + [sections(), details()]
names = {'A-000': 'cover-key-plan', 'A-100': 'hall-l-lobby-plan', 'A-201': 'sections-elevations', 'A-501': 'details'}

# A proposed wing (tools/layout/proposed-wing-*.json), laid out beyond the closed arch as layoutHall() would place it:
# the closed arch opens, the first exhibit stands LAYOUT.afterArch past it, and the hall closes LAYOUT.toArch after the last.
import glob
for pf in sorted(glob.glob(os.path.join(ROOT, 'tools', 'layout', 'proposed-wing-*.json'))):
    P = json.load(open(pf, encoding='utf-8'))
    LAY = L['LAYOUT']; w = P['wing']
    if w != len(EDGES): continue  # only the next wing after those built
    z = ZF - LAY['afterArch'] + LAY['step']; new = []
    for i, item in enumerate(P['exhibits']):
        z -= LAY['step']
        new.append(dict(item, id='proposed-%d' % i, wing=w, build=True, proposed=True, z=z, side=1 if i % 2 else -1, tag=w * 100 + i + 1, game=''))
    DIV = DIV + [ZF]; ZF = z - LAY['toArch']; EX = EX + new; EDGES = DIV + [ZF]; LEN = Z0 - ZF
    WING_NAME = WING_NAME + [P['name']]; WING_DATES = WING_DATES + [P['dates']]
    sh = wing_sheet(w, P['status'])
    sheets.append(sh); names[sh.num] = 'wing-%s-proposed' % ROMAN[w - 1].lower()
for f in os.listdir(OUT):
    if f.startswith('librarium-') and f.endswith('.svg'): os.remove(os.path.join(OUT, f))  # sheets from an earlier run
for sh in sheets:
    nm = names.get(sh.num) or f'wing-{ROMAN[int(sh.num[-1]) - 1].lower()}-plan'
    fn = os.path.join(OUT, f'librarium-{sh.num}-{nm}.svg')
    open(fn, 'w').write(sh.svg())
    print(os.path.relpath(fn, ROOT), sh.scale_note)
