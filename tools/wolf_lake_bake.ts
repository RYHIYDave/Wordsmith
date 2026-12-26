// THE MIST WOLF'S LAKE baked for Godot (src/art/wolf_lake.ts; read by godot/scripts/snow/wolf_lake.gd): godot/assets/wolf_lake/
//   ground.png    the hall, one byte a dot: which ink (lake.json `inks`), 0 none;  bare.png  the lake's ice as it lies under the snow, the same (only `bare` of it)
//   ice.png       the pieces of the frozen fall that his howl brings down, as they stand in the lake, on one sheet: red which ink, green how high over the water each dot is (128 and more; less: under it)
//                 (src/art/wolf_fall_ice.ts);
//   foot.png      what each does to the lake it stands in, in four parts (lake.json `foot`): `flat` the hole, its water, the plates behind; `near` the plates before it; `gone` what is left of it in
//                 the hole when it has been struck to pieces; `shade` what makes the ice darker there. Red which ink (of the shade: which kind), green when each dot comes (src/art/wolf_ice_foot.ts)
//   broken.png    the fall with those gone: red which ink, green of which piece each dot is
//   cracks.png    the cracks where a piece has struck, six ways of it, those through the fall as he howls, and what his claws tear, for sixteen ways he may run and either paw: red which ink, green how far along the crack each dot is, blue which pieces
//                 of the fall it goes with (src/art/wolf_cracks.ts)
//   things.png    the boulders, the boat, the firs, on one sheet, the same;  lake.json  where all of it is
//   layout.json, monsters.json    the grid one walks on and who is there, as every floor's
//   node --import tsx tools/wolf_lake_bake.ts      (about 20 seconds)
import fs from 'node:fs';
import zlib from 'node:zlib';
import { AT, BLOCK, FALL, INKS, LEES, MOON, PIC, SHADES, onLake, paint } from '../src/art/wolf_lake';
import { FALLEN, KINDS, THINGS, slab } from '../src/art/wolf_lake_things';
import type { Thing } from '../src/art/wolf_lake_things';
import { CHUNKS, broken, pieces } from '../src/art/wolf_fall_ice';
import { footOf } from '../src/art/wolf_ice_foot';
import type { Layer, Stood } from '../src/art/wolf_ice_foot';
import { WAYS, risen, struck, torn } from '../src/art/wolf_cracks';

const OUT = 'godot/assets/wolf_lake', t0 = Date.now();
fs.mkdirSync(OUT, { recursive: true });
function png(name: string, w: number, h: number, kind: number, raw: Buffer): void {
  const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = kind;
  fs.writeFileSync(`${OUT}/${name}.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
function grey(name: string, w: number, h: number, d: Uint8Array): void {
  const raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  png(name, w, h, 0, raw);
}
// ---- the hall; the block of ice he howls on is part of it (nobody goes behind it)
const P = paint(SHADES), blit = (t: Thing, x: number, g: number): void => { for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) { const v = t.ink[j * t.w + i]; if (v) P.ink[(g + PIC.y - t.ay + j) * PIC.w + x + PIC.x - t.ax + i] = v; } };
const hall = P.ink.slice(), lies: [Thing, number, number][] = [...FALLEN.map(([f, x, g]) => [f(), x, g] as [Thing, number, number]), [slab(), BLOCK.x, BLOCK.g]];
for (const [t, x, g] of lies) blit(t, x, g);
grey('ground', PIC.w, PIC.h, P.ink);
const B = { x: -920, y: -260, w: 1840, h: 640 }, b = new Uint8Array(B.w * B.h);
for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) b[y * B.w + x] = P.bare[(y + B.y + PIC.y) * PIC.w + x + B.x + PIC.x];
grey('bare', B.w, B.h, b);
const own = Object.fromEntries(Object.entries(KINDS).map(([k, f]) => [k, f()]));
// ---- what his howl brings down, and the fall without it
const Q = pieces(hall), iw = 1024, icuts: number[][] = []; let ix = 0, iy = 0, ih = 0;
const order = Q.map((t, n) => ({ t, n })).sort((p, q) => q.t.h - p.t.h), spot: [Stood, number, number][] = [];
// (last: how it leans, degrees; how much of it is under the water; where the middle of its foot was, up there)
for (const { t, n } of order) { if (ix + t.w > iw) { ix = 0; iy += ih + 1; ih = 0; } const at = CHUNKS[n].at, xs = at.map((p) => p[0]), hs = at.map((p) => p[1]); icuts[n] = [ix, iy, t.w, t.h, t.ax, t.ay, CHUNKS[n].howl, CHUNKS[n].lean, t.deep, (Math.min(...xs) + Math.max(...xs)) / 2, -262 - Math.min(...hs) - t.deep]; spot.push([t, ix, iy]); ix += t.w + 1; ih = Math.max(ih, t.h); }
const two = (name: string, w: number, h: number, all: readonly { w: number; h: number; x: number; y: number; r: Uint8Array; g: Uint8Array }[]): void => { const o = Buffer.alloc((w * 3 + 1) * h); for (const q of all) for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const k = (q.y + j) * (w * 3 + 1) + 1 + (q.x + i) * 3, v = q.r[j * q.w + i]; if (v) { o[k] = v; o[k + 1] = q.g[j * q.w + i]; } } png(name, w, h, 2, o); };
two('ice', iw, iy + ih, spot.map(([t, x, y]) => ({ w: t.w, h: t.h, x, y, r: t.ink, g: t.over })));
// ---- what each does to the lake: four parts of it, each cut to what is on it
const PARTS = ['flat', 'near', 'gone', 'shade'] as const, fcuts: Record<string, number[]>[] = Q.map(() => ({})), all: { n: number; k: string; w: number; h: number; ax: number; ay: number; r: Uint8Array; g: Uint8Array; x: number; y: number }[] = [];
Q.forEach((t, n) => { const f = footOf(n, t); for (const k of PARTS) { const l: Layer = f[k]; let x0 = l.w, x1 = 0, y0 = l.h, y1 = 0; for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.ink[y * l.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, r = new Uint8Array(w * h), g = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { r[y * w + x] = l.ink[(y + y0) * l.w + x + x0]; g[y * w + x] = l.when[(y + y0) * l.w + x + x0]; } all.push({ n, k, w, h, ax: l.ax - x0, ay: l.ay - y0, r, g, x: 0, y: 0 }); } });
let fx = 0, fy = 0, fh = 0; const fw = 1024; for (const q of [...all].sort((p, r) => r.h - p.h)) { if (fx + q.w > fw) { fx = 0; fy += fh + 1; fh = 0; } q.x = fx; q.y = fy; fcuts[q.n][q.k] = [fx, fy, q.w, q.h, q.ax, q.ay]; fx += q.w + 1; fh = Math.max(fh, q.h); }
two('foot', fw, fy + fh, all);
const br = broken(hall), rgb = Buffer.alloc((br.w * 3 + 1) * br.h); for (let y = 0; y < br.h; y++) for (let x = 0; x < br.w; x++) { rgb[y * (br.w * 3 + 1) + 1 + x * 3] = br.ink[y * br.w + x]; rgb[y * (br.w * 3 + 1) + 2 + x * 3] = br.of[y * br.w + x]; }
png('broken', br.w, br.h, 2, rgb);
// ---- the cracks, each cut to its own size, in rows
const CR = [...Array.from({ length: 6 }, (_, i) => struck(i)), risen(1, hall), risen(2, hall), ...Array.from({ length: WAYS * 2 }, (_, i) => torn(i >> 1, i & 1 ? -1 : 1))].map((c) => {
  let x0 = c.w, x1 = 0, y0 = c.h, y1 = 0; for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (c.ink[y * c.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { c, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}), cw = 1024, ccuts: number[][] = []; let cx = 0, cy = 0, ch = 0;
for (const { q, n } of CR.map((q, n) => ({ q, n })).sort((a, b2) => b2.q.h - a.q.h)) { if (cx + q.w > cw) { cx = 0; cy += ch + 1; ch = 0; } ccuts[n] = [cx, cy, q.w, q.h, q.c.ax - q.x0, q.c.ay - q.y0, q.c.far]; cx += q.w + 1; ch = Math.max(ch, q.h); }
const crh = cy + ch, cr = Buffer.alloc((cw * 3 + 1) * crh);
CR.forEach(({ c, x0, y0, w, h }, n) => { const [X0, Y0] = ccuts[n]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y + y0) * c.w + x + x0, o = (Y0 + y) * (cw * 3 + 1) + 1 + (X0 + x) * 3; if (!c.ink[k]) continue; cr[o] = c.ink[k]; cr[o + 1] = c.when[k]; cr[o + 2] = c.by[k]; } });
png('cracks', cw, crh, 2, cr);
// ---- where snow lies, for the rules' own use: one in eight dots
const M = { w: B.w / 8, h: B.h / 8 }, m = new Uint8Array(M.w * M.h);
for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) m[y * M.w + x] = P.deep[(y * 8 + 4 + B.y + PIC.y) * PIC.w + x * 8 + 4 + B.x + PIC.x] > 4 ? 1 : 0;
// ---- what stands
const cuts: Record<string, number[]> = {}, made = Object.entries(own).sort((p, q) => q[1].h - p[1].h), SW = 1024, place: [Thing, number, number][] = [];
let X = 0, Y = 0, row = 0;
for (const [k, t] of made) { if (X + t.w > SW) { X = 0; Y += row + 1; row = 0; } cuts[k] = [X, Y, t.w, t.h, t.ax, t.ay]; place.push([t, X, Y]); X += t.w + 1; row = Math.max(row, t.h); }
const SH = Y + row, sheet = new Uint8Array(SW * SH);
for (const [t, x, y] of place) for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) sheet[(y + j) * SW + x + i] = t.ink[j * t.w + i];
grey('things', SW, SH, sheet);
// ---- the grid: 48 tiles a side, the lake's middle at 24, 24
const N = 48, C = 24, tiles: number[] = [], scr = (x: number, y: number): [number, number] => [(x - y) * 32, (x + y - 2 * C) * 16], tile = (px: number, g: number): [number, number] => [C + (px / 32 + g / 16) / 2, C + (g / 16 - px / 32) / 2];
const solid = [...LEES.map((p) => ({ x: p.x, g: p.g - 6, r: 0.95 })), ...THINGS.filter((p) => p.k === 'boat').flatMap((p) => [-46, 0, 46].map((d) => ({ x: p.x + d, g: p.g - d * 0.18, r: 0.75 }))), ...THINGS.filter((p) => p.k.startsWith('small')).map((p) => ({ x: p.x, g: p.g - 3, r: 0.6 }))];
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const [px, g] = scr(x + 0.5, y + 0.5), hit = solid.some((s) => Math.hypot(px - s.x, (g - s.g) * 2) / 45.25 < s.r) || Math.hypot(px - BLOCK.x, (g - BLOCK.g + 6) * 2) / 45.25 < 1.9;
  tiles.push(onLake(px, g, 6) ? (hit ? 2 : 1) : 0);
}
const walk = tiles.map((t) => (t === 1 ? 1 : 0)), zero = tiles.map(() => 0), r2 = (v: number): number => Math.round(v * 100) / 100, start = tile(70, 196).map(r2), den = tile(0, -60).map(r2);
fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify({
  depth: 9, seed: 1, w: N, h: N, title: { name: 'The Frozen Fall', level: '' }, ways: null, body: null, tiles, variant: zero, cut: null, height: null, walk, low: zero, stair: null, step: null, open: walk,
  start: { x: start[0], y: start[1], fx: -0.7, fy: -0.7 }, boss: { x: den[0], y: den[1] }, rooms: [{ id: 0, x: C - 12, y: C - 12, w: 24, h: 24, kind: 'boss', path: 0 }], props: [], doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: [], arena: null,
}));
const src = JSON.parse(fs.readFileSync('godot/assets/floor9/monsters.json', 'utf8')) as { monsters: Record<string, unknown>[]; defs: Record<string, unknown> }, wolf = src.monsters.find((q) => q.kind === 'mistwolf') as Record<string, unknown>;
fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: { x: start[0], y: start[1] }, monsters: [{ ...wolf, id: 1, x: den[0], y: den[1] }], defs: { mistwolf: src.defs.mistwolf } }));
fs.writeFileSync(`${OUT}/lake.json`, JSON.stringify({
  inks: INKS.map((c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`), at: AT, pic: PIC, bare: B, snow: { w: M.w, h: M.h, d: Buffer.from(m).toString('base64') }, middle: [C, C], cuts, things: THINGS.map((p) => [p.k, p.x, p.g]), lees: LEES.map((p) => tile(p.x, p.g).map(r2)),
  block: [...tile(BLOCK.x, BLOCK.g - BLOCK.h + 2).map(r2), BLOCK.h], fall: FALL, moon: MOON, ice: icuts, foot: fcuts, broken: [br.x - PIC.x, br.y - PIC.y, br.w, br.h], chunks: CHUNKS.map((c) => c.at.map(([x, h]) => [x, -262 - h])), cracks: ccuts,
}));
console.log(`the lake: ${walk.filter((v) => v).length} tiles to walk on, ${THINGS.length} things of ${made.length} kinds, sheet ${SW} by ${SH}, ${INKS.length} inks; ${Math.round((Date.now() - t0) / 1000)} s`);
