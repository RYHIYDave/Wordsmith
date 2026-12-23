// THE LOGGING CAMP'S TEST GROUND AND ITS FALLING TREE, for the camp's people to fight on (godot/scripts/jungle/logcamp.gd), painted by jungle_camp.ts:
// godot/assets/logcamp/ ground.bin, tree.bin (one byte a dot), their colours, camp.json, layout.json, monsters.json. The real floor is made elsewhere.
//   npx esbuild tools/camp_ground.ts --bundle --platform=node --format=esm --outfile=/tmp/cground.mjs && node /tmp/cground.mjs
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as C from '../src/art/jungle_camp';
import { shoots } from '../src/art/jungle_folk';
import { hash } from '../src/art/jungle_kit';
import { encodePng } from './png.mjs';
const OUT = 'godot/assets/logcamp', W = 2880, H = 1400, CX = W / 2, CY = H / 2;
fs.mkdirSync(OUT, { recursive: true });
/** Its colours in a list of 255: the commonest, and every other one to the nearest of them. */
function save(name: string, w: number, h: number, d: Uint8ClampedArray, clear: boolean): void {
  const n = new Map<number, number>(); for (let i = 0; i < w * h; i++) if (!clear || d[i * 4 + 3]) { const v = (d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]; n.set(v, (n.get(v) ?? 0) + 1); }
  const top = [...n].sort((a, b) => b[1] - a[1]).slice(0, 255).map(([v]) => v), to = new Map(top.map((v, i) => [v, i + 1])), row = new Uint8Array(1024); top.forEach((v, i) => row.set([v >> 16, (v >> 8) & 255, v & 255, 255], (i + 1) * 4));
  for (const v of n.keys()) if (!to.has(v)) { let b = 0, m = 1e9; top.forEach((q, i) => { const e = ((v >> 16) - (q >> 16)) ** 2 + (((v >> 8) & 255) - ((q >> 8) & 255)) ** 2 + ((v & 255) - (q & 255)) ** 2; if (e < m) (m = e), (b = i); }); to.set(v, b + 1); }
  const img = Buffer.alloc(w * h); for (let i = 0; i < w * h; i++) if (!clear || d[i * 4 + 3]) img[i] = to.get((d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]) as number;
  const hd = Buffer.alloc(8); hd.writeUInt32LE(w, 0); hd.writeUInt32LE(h, 4); fs.writeFileSync(`${OUT}/${name}.bin`, Buffer.concat([hd, zlib.deflateSync(img, { level: 9 })])); fs.writeFileSync(`${OUT}/${name}_inks.png`, encodePng(256, 1, row));
  console.log(name, w, h, `${n.size} colours, ${((w * h) / 1e6).toFixed(2)} MB held, ${(fs.statSync(`${OUT}/${name}.bin`).size / 1e6).toFixed(2)} on disk`);
}
// ---- the ground: the forest's wall along the upper left, the camp the rest; ruts, sawdust, water
const S = new C.Scene(W, H), out = (x: number, y: number): number => (x - CX) * 0.52 + (y - CY) * 0.95 + 560;
const land: C.Land = { out, bank: () => 999, ruts: [[[2950, 520], [2300, 640], [1700, 760], [1100, 1000], [700, 1450]], [[1500, 1450], [1640, 1000], [2100, 640], [2500, 330], [2900, 180]]], dust: [[1440, 640, 230], [1900, 860, 210], [1120, 900, 170], [2200, 520, 190], [1640, 1120, 180], [2400, 960, 200]], pools: [[1800, 700, 70], [2050, 1010, 90], [1500, 980, 60]] };
const stand: C.Placed[] = [], stumps: [number, number, number][] = [], put = (t: C.Thing, x: number, y: number, m: Partial<C.Placed> = {}): void => { stand.push({ d: t.d, ax: t.C.ax, ay: t.C.ay, x, y, cast: true, ...m }); };
for (const [x, y, r, s] of [[150, 760, 78, 3], [420, 560, 64, 5], [700, 420, 70, 8], [980, 270, 56, 11], [1250, 150, 50, 12], [300, 380, 50, 13], [620, 220, 46, 14], [90, 480, 60, 15], [900, 90, 40, 16]] as const) put(C.giant(r, Math.max(140, y + 40), s), x, y, { cast: false });
for (const [x, y, r, s] of [[1010, 560, 34, 2], [1330, 420, 28, 3], [820, 860, 38, 4], [1700, 480, 30, 6], [2120, 760, 36, 7], [1460, 1160, 34, 9], [980, 1130, 30, 10], [2020, 1180, 36, 21], [2440, 760, 30, 22], [1980, 400, 26, 23]] as const) { put(C.stump(r, 18, s, 0.3), x, y, { sink: 1.5 }); stumps.push([x - CX, y - CY, r]); if (s % 3 === 0) put(shoots(6, 30, s), x, y - 16); }
put(C.stack(8, 8, 13, 130, 4), 2560, 420); put(C.stack(6, 7, 13, 120, 14), 2660, 1180); put(C.stack(5, 6, 13, 110, 15), 480, 1300);
for (const p of stand) if (p.cast) C.castOf(S, p);
C.paintGround(S, land); for (const p of stand) C.lay(S, p);
let i = 0; for (let y = 40; y < H; y += 13) for (let x = -20; x < W; x += 27) { i++; const X = x + (hash(i, 1, 71) - 0.5) * 24, Y = y + (hash(i, 2, 71) - 0.5) * 13, o = out(X, Y); if (o > -8 || hash(i, 3, 71) < 0.34 || o < -420) continue; C.bush(S, X, Y, 16 + hash(i, 5, 71) * 18, 2.9 + 1.2 * C.step(110, 0, -o) - 1.2 * C.step(60, 330, -o) + (hash(i, 4, 71) - 0.5) * 0.8, i); }
save('ground', W, H, S.rgb, false);
// ---- the tree: nine moments of its fall, from upright to the ground. Its foot at (0, 0) of each picture
const LONG = 800, at: number[][] = [], cuts: { w: number; h: number; d: Uint8ClampedArray; x: number; y: number }[] = [];
for (const deg of [87, 84, 77, 64, 47, 30, 15, 5, 0]) {
  const a = (deg * Math.PI) / 180, F = C.falling(LONG * Math.cos(a) + 1, 58, 58 + LONG * Math.sin(a) - (deg ? 0 : 12), 20, 58, 7), T = new C.Scene(1500, 1500), X = 320, Y = 1240;
  C.lay(T, { d: F.t.d, ax: F.t.C.ax, ay: F.t.C.ay, x: X, y: Y }); C.crown(T, F, X, Y, 5);
  let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) if (T.rgb[(y * T.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) d.set(T.rgb.subarray(((y + y0) * T.w + x0) * 4, ((y + y0) * T.w + x0 + w) * 4), y * w * 4); cuts.push({ w, h, d, x: x0 - X, y: y0 - Y });
}
{ const w = Math.max(2400, ...cuts.map((c) => c.w)); let x = 0, y = 0, high = 0; for (const c of [...cuts].map((c, k) => ({ ...c, k })).sort((p, q) => q.h - p.h)) { if (x + c.w > w) (x = 0), (y += high + 1), (high = 0); at[c.k] = [x, y, c.w, c.h, c.x, c.y]; x += c.w + 1; high = Math.max(high, c.h); } const h = y + high, d = new Uint8ClampedArray(w * h * 4); cuts.forEach((c, k) => { for (let v = 0; v < c.h; v++) d.set(c.d.subarray(v * c.w * 4, (v + 1) * c.w * 4), ((at[k][1] + v) * w + at[k][0]) * 4); }); save('tree', w, h, d, true); }
// ---- where one walks: 60 by 60 tiles, their middle the picture's
const N = 60, tiles: number[] = [], sx = (x: number, y: number): [number, number] => [(x - y) * 32, (x + y - N) * 16];
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [X, Y] = sx(x + 0.5, y + 0.5), o = out(X + CX, Y + CY); tiles.push(Math.abs(X) < 790 && Math.abs(Y) < 385 && o > 30 && !stumps.some(([a, b, r]) => Math.hypot(X - a, (Y - b) * 2) < r * 0.8) ? 1 : 3); }
const flat = (v: number): number[] => tiles.map(() => v), at0 = ((X: number, Y: number): [number, number] => [(X / 32 + Y / 16) / 2 + N / 2, (Y / 16 - X / 32) / 2 + N / 2])(-520, 330), start = { x: at0[0], y: at0[1], fx: 0.7, fy: -0.7 };
fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify({ depth: 9, seed: 1, w: N, h: N, title: { name: 'The Logging Camp', level: '' }, ways: null, body: null, tiles, variant: flat(0), cut: null, height: null, walk: tiles.map((t) => (t === 1 ? 1 : 0)), low: flat(0), stair: null, step: null, open: flat(1), start, boss: { x: start.x, y: start.y }, rooms: [{ id: 0, x: 2, y: 2, w: N - 4, h: N - 4, kind: 'start', path: 0 }], props: [], doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: [], arena: null }));
fs.writeFileSync(`${OUT}/camp.json`, JSON.stringify({ ground: [W, H], tree: at, long: LONG }));
// ---- who is there (the store the check's scenes are peopled from as well): kind, life, blow, size
const K: Record<string, [string, number, number, number, number, number]> = { camp_logger: ['Logger', 150, 26, 38, 0.36, 12], camp_hookman: ['Hook Man', 330, 28, 42, 0.44, 24], camp_hound: ['Camp Hound', 85, 14, 21, 0.36, 8], camp_vine: ['Vine Spirit', 185, 20, 30, 0.4, 14], camp_hornet: ['Hide Hornet', 48, 14, 20, 0.3, 9], camp_felled: ['The Felled One', 1500, 80, 104, 1.0, 90] };
const defs = Object.fromEntries(Object.entries(K).map(([k, [name, life, lo, hi, r, xp]]) => [k, { kind: k, name, life, dmgMin: lo, dmgMax: hi, speed: 3, radius: r, range: 1, windup: 0.4, cooldown: 1.2, xp, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' }]));
const back = (X: number, Y: number): [number, number] => [(X / 32 + Y / 16) / 2 + N / 2, (Y / 16 - X / 32) / 2 + N / 2];
const who: [string, number, number][] = [];
for (const [k, X, Y] of [['camp_logger', 330, -40], ['camp_logger', 420, 40], ['camp_logger', 380, 110], ['camp_logger', 470, -70], ['camp_logger', 520, 60], ['camp_hookman', 480, 0], ['camp_hookman', 400, 170], ['camp_hound', 350, 70], ['camp_hound', 330, 130], ['camp_vine', -300, 60], ['camp_vine', -360, 130], ['camp_vine', -250, 150], ['camp_vine', -330, -10], ['camp_vine', -420, 60], ['camp_felled', -430, 120], ['camp_hornet', -280, 0], ['camp_hornet', -320, 90], ['camp_hornet', -260, 90]] as const) who.push([k, ...back(X, Y)]);
fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: { x: start.x, y: start.y }, defs, monsters: who.map(([kind, x, y], n) => { const [name, life, lo, hi, r, xp] = K[kind]; return { id: n + 1, kind, name, x, y, r, fx: 0.7, fy: 0.7, life, maxLife: life, dmgMin: lo, dmgMax: hi, speed: 3, elite: false, champion: false, boss: false, packId: kind.match(/logger|hook|hound/) ? 1 : 2, xp, seed: hash(n, 1, 1), figure: 'skeleton', words: [], half: [], carries: [], state: 'sleep', dead: false, seen: false }; }) }));
void sx;
