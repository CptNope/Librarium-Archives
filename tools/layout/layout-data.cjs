#!/usr/bin/env node
// The hall's layout as data, for the blueprints: runs the hall's own layoutHall() (src/hall/05-hall.js) over its
// exhibit list (src/hall/09-exhibit-data.js), with stand-ins for everything three.js, and writes
// { HALL, LAYOUT, STOPS } as JSON. Each stop has its id, wing, titles and, if it stands in the hall, z and side.
//   node tools/layout/layout-data.cjs [out.json]      (default dist/layout/layout.json)
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..', '..');
const out = process.argv[2] || path.join(root, 'dist', 'layout', 'layout.json');
const read = f => fs.readFileSync(path.join(root, 'src', 'hall', f), 'utf8');
// Anything the files touch that is not defined here (THREE, MAT, the build functions) is a do-nothing stand-in.
const stub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : stub), apply: () => stub, construct: () => stub });
const target = {};
const sandbox = new Proxy(target, { has: () => true, get: (t, k) => (k === Symbol.unscopables ? undefined : k in t ? t[k] : k in globalThis ? globalThis[k] : stub), set: (t, k, v) => { t[k] = v; return true; } });
const ctx = vm.createContext({ sandbox });
vm.runInContext(`with (sandbox) { ${read('05-hall.js')}\n${read('09-exhibit-data.js')}\n layoutHall();
  result = { HALL: { half: HALL.half, zNear: HALL.zNear, zFar: HALL.zFar, h: HALL.h, dividers: HALL.dividers.slice() }, LAYOUT: Object.assign({}, LAYOUT),
    STOPS: STOPS.map(s => ({ id: s.id, wing: s.wing, title: s.title, short: s.short, date: s.date, eyebrow: s.eyebrow, game: s.game, build: !!s.build, desk: s.desk || null, z: s.z, side: s.side })) }; }`, ctx);
const data = target.result;
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(data, null, 1));
const ex = data.STOPS.filter(s => s.build);
console.log(`${path.relative(root, out)}: ${ex.length} exhibits, ${(data.HALL.zNear - data.HALL.zFar).toFixed(1)} m, arches at z ${data.HALL.dividers.join(', ')}`);
