// THE MIST WOLF'S LAKE baked for Godot (src/art/wolf_lake.ts; read by godot/scripts/snow/wolf_lake.gd): godot/assets/wolf_lake/
//   ground.png    the hall, one byte a dot: which ink (lake.json `inks`), 0 none;  bare.png  the lake's ice as it lies under the snow, the same (only `bare` of it)
//   things.png    the boulders, the boat, the firs, on one sheet, the same;  lake.json  where all of it is
//   layout.json, monsters.json    the grid one walks on and who is there, as every floor's
//   node --import tsx tools/wolf_lake_bake.ts      (about 20 seconds)
import fs from 'node:fs';
import zlib from 'node:zlib';
import { AT, BLOCK, FALL, INKS, LEES, MOON, PIC, SHADES, onLake, paint } from '../src/art/wolf_lake';
import { FALLEN, KINDS, THINGS, slab } from '../src/art/wolf_lake_things';
import type { Thing } from '../src/art/wolf_lake_things';

const OUT = 'godot/assets/wolf_lake', t0 = Date.now();
fs.mkdirSync(OUT, { recursive: true });
function grey(name: string, w: number, h: number, d: Uint8Array): void {
  const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
  const raw = Buffer.alloc((w + 1) * h), head = Buffer.alloc(13);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8;
  fs.writeFileSync(`${OUT}/${name}.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
// ---- the hall; the block of ice he howls on is part of it (nobody goes behind it)
const P = paint(SHADES), blit = (t: Thing, x: number, g: number): void => { for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) { const v = t.ink[j * t.w + i]; if (v) P.ink[(g + PIC.y - t.ay + j) * PIC.w + x + PIC.x - t.ax + i] = v; } };
for (const [f, x, g] of FALLEN) blit(f(), x, g);
blit(slab(), BLOCK.x, BLOCK.g);
grey('ground', PIC.w, PIC.h, P.ink);
const B = { x: -920, y: -260, w: 1840, h: 640 }, b = new Uint8Array(B.w * B.h);
for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) b[y * B.w + x] = P.bare[(y + B.y + PIC.y) * PIC.w + x + B.x + PIC.x];
grey('bare', B.w, B.h, b);
// ---- where snow lies, for the rules' own use: one in eight dots
const M = { w: B.w / 8, h: B.h / 8 }, m = new Uint8Array(M.w * M.h);
for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) m[y * M.w + x] = P.deep[(y * 8 + 4 + B.y + PIC.y) * PIC.w + x * 8 + 4 + B.x + PIC.x] > 4 ? 1 : 0;
// ---- what stands
const cuts: Record<string, number[]> = {}, made = Object.entries(KINDS).map(([k, f]) => [k, f()] as const).sort((p, q) => q[1].h - p[1].h), SW = 1024, place: [Thing, number, number][] = [];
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
  block: [...tile(BLOCK.x, BLOCK.g - BLOCK.h + 2).map(r2), BLOCK.h], fall: FALL, moon: MOON,
}));
console.log(`the lake: ${walk.filter((v) => v).length} tiles to walk on, ${THINGS.length} things of ${made.length} kinds, sheet ${SW} by ${SH}, ${INKS.length} inks; ${Math.round((Date.now() - t0) / 1000)} s`);
